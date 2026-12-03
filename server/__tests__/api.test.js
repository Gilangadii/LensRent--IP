const request = require('supertest')

const mockVerifyIdToken = jest.fn()
const mockGenerateContent = jest.fn()
const mockCreateTransaction = jest.fn()
const mockPaymentStatus = jest.fn()

jest.mock('../models', () => ({
  User: { create: jest.fn(), findOne: jest.fn(), findOrCreate: jest.fn(), findByPk: jest.fn() },
  Equipment: { findAll: jest.fn(), findByPk: jest.fn(), create: jest.fn() },
}))

jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({ verifyIdToken: mockVerifyIdToken })),
}))

jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: { generateContent: mockGenerateContent },
  })),
}))

jest.mock('midtrans-client', () => ({
  Snap: jest.fn().mockImplementation(() => ({
    createTransaction: mockCreateTransaction,
    transaction: { status: mockPaymentStatus },
  })),
}))

const { User, Equipment } = require('../models')
const { hashPassword, signToken } = require('../helpers/helper')
const app = require('../app')

const admin = { id: 1, email: 'admin@example.com', role: 'admin' }
const customer = { id: 2, email: 'renter@example.com', role: 'customer' }
const adminToken = signToken({ id: admin.id, email: admin.email, role: admin.role })
const customerToken = signToken({ id: customer.id, email: customer.email, role: customer.role })
const auth = token => ({ Authorization: `Bearer ${token}` })

function makeEquipment(overrides = {}) {
  const equipment = {
    id: 10,
    name: 'Canon R6',
    category: 'Camera',
    description: 'Mirrorless camera',
    pricePerDay: 250000,
    imgUrl: 'https://example.com/camera.jpg',
    status: 'Available',
    rentDays: 0,
    orderId: null,
    rentedBy: null,
    update: jest.fn(async function update(values) {
      Object.assign(this, values)
      return this
    }),
    destroy: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  }
  return equipment
}

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(console, 'error').mockImplementation(() => {})
  User.findByPk.mockImplementation(async id => Number(id) === admin.id ? admin : customer)
  User.create.mockResolvedValue({ id: 3, email: 'new@example.com', role: 'customer' })
  User.findOne.mockResolvedValue({
    id: customer.id,
    email: customer.email,
    role: customer.role,
    password: hashPassword('kamera123'),
  })
  User.findOrCreate.mockResolvedValue([customer, true])
  Equipment.findAll.mockResolvedValue([])
  Equipment.findByPk.mockResolvedValue(makeEquipment())
  Equipment.create.mockResolvedValue(makeEquipment({ id: 11 }))
  mockVerifyIdToken.mockResolvedValue({ getPayload: () => ({ email: customer.email }) })
  mockGenerateContent.mockResolvedValue({ text: 'Canon R6 cocok.' })
  mockCreateTransaction.mockResolvedValue({ token: 'snap-token' })
  mockPaymentStatus.mockResolvedValue({
    order_id: 'RENT-10-2-123',
    gross_amount: '500000',
    transaction_status: 'settlement',
  })
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('authentication endpoints', () => {
  test('registers a user and returns 201', async () => {
    const response = await request(app).post('/register').send({ email: 'new@example.com', password: 'kamera123' })
    expect(response.status).toBe(201)
    expect(response.body).toEqual({ id: 3, email: 'new@example.com', role: 'customer' })
    expect(User.create).toHaveBeenCalledWith({ email: 'new@example.com', password: 'kamera123', role: 'customer' })
  })

  test('maps duplicate email to 400', async () => {
    const error = new Error('duplicate')
    error.name = 'SequelizeUniqueConstraintError'
    error.errors = [{ message: 'Email already registered' }]
    User.create.mockRejectedValue(error)
    const response = await request(app).post('/register').send({ email: 'new@example.com', password: 'kamera123' })
    expect(response.status).toBe(400)
    expect(response.body.message).toBe('Email already registered')
  })

  test('maps user validation errors to 400', async () => {
    const error = new Error('invalid')
    error.name = 'SequelizeValidationError'
    error.errors = [{ message: 'Invalid email format' }]
    User.create.mockRejectedValue(error)
    const response = await request(app).post('/register').send({ email: 'bad', password: '123' })
    expect(response.status).toBe(400)
    expect(response.body.message).toBe('Invalid email format')
  })

  test('maps database errors to 400 and unexpected errors to 500', async () => {
    const databaseError = new Error('database failure')
    databaseError.name = 'SequelizeDatabaseError'
    User.create.mockRejectedValueOnce(databaseError)
    const invalid = await request(app).post('/register').send({ email: 'new@example.com', password: 'kamera123' })
    expect(invalid.status).toBe(400)
    expect(invalid.body.message).toBe('Invalid Input')

    User.findOne.mockRejectedValueOnce(new Error('unexpected failure'))
    const failure = await request(app).post('/login').send({ email: customer.email, password: 'kamera123' })
    expect(failure.status).toBe(500)
    expect(failure.body.message).toBe('Internal Server Error')
  })

  test('logs in and returns access token and profile', async () => {
    const response = await request(app).post('/login').send({ email: customer.email, password: 'kamera123' })
    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ id: customer.id, email: customer.email, role: 'customer' })
    expect(response.body.access_token).toEqual(expect.any(String))
  })

  test('rejects incomplete login with 400 and invalid credentials with 401', async () => {
    const missing = await request(app).post('/login').send({ email: customer.email })
    expect(missing.status).toBe(400)
    User.findOne.mockResolvedValue(null)
    const invalid = await request(app).post('/login').send({ email: customer.email, password: 'wrongpass' })
    expect(invalid.status).toBe(401)
    expect(invalid.body.message).toBe('Invalid email or password')
  })

  test('accepts Google login and creates or finds the user', async () => {
    const response = await request(app).post('/google-login').send({ googleToken: 'google-id-token' })
    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ id: customer.id, email: customer.email, role: 'customer' })
    expect(User.findOrCreate).toHaveBeenCalledWith(expect.objectContaining({ where: { email: customer.email } }))
  })

  test('rejects missing or invalid Google token', async () => {
    const missing = await request(app).post('/google-login').send({})
    expect(missing.status).toBe(400)
    mockVerifyIdToken.mockRejectedValueOnce(new Error('bad google token'))
    const invalid = await request(app).post('/google-login').send({ googleToken: 'bad' })
    expect(invalid.status).toBe(401)
  })
})

describe('equipment endpoints', () => {
  test('requires a valid bearer token', async () => {
    const missing = await request(app).get('/equipments')
    const invalid = await request(app).get('/equipments').set(auth('invalid-token'))
    expect(missing.status).toBe(401)
    expect(invalid.status).toBe(401)
  })

  test('lists equipment with optional filters', async () => {
    Equipment.findAll.mockResolvedValue([makeEquipment()])
    const response = await request(app).get('/equipments?category=Camera&status=Available').set(auth(customerToken))
    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(Equipment.findAll).toHaveBeenCalledWith(expect.objectContaining({ where: { category: 'Camera', status: 'Available' } }))
  })

  test('reads an equipment item and returns 404 when absent', async () => {
    const success = await request(app).get('/equipments/10').set(auth(customerToken))
    expect(success.status).toBe(200)
    Equipment.findByPk.mockResolvedValueOnce(null)
    const missing = await request(app).get('/equipments/99').set(auth(customerToken))
    expect(missing.status).toBe(404)
  })

  test('allows only admins to create, update, and delete catalog items', async () => {
    const forbidden = await request(app).post('/equipments').set(auth(customerToken)).send({ name: 'Nope' })
    expect(forbidden.status).toBe(403)

    const body = {
      name: 'Sony A7', category: 'Camera', description: 'Full frame',
      pricePerDay: 200000, imgUrl: 'https://example.com/sony.jpg', status: 'Rented',
    }
    const created = await request(app).post('/equipments').set(auth(adminToken)).send(body)
    expect(created.status).toBe(201)
    expect(Equipment.create).toHaveBeenCalledWith({
      name: body.name, category: body.category, description: body.description,
      pricePerDay: body.pricePerDay, imgUrl: body.imgUrl,
    })

    const updateItem = makeEquipment()
    Equipment.findByPk.mockResolvedValueOnce(updateItem)
    const updated = await request(app).put('/equipments/10').set(auth(adminToken)).send(body)
    expect(updated.status).toBe(200)
    expect(updateItem.update).toHaveBeenCalledWith({
      name: body.name, category: body.category, description: body.description,
      pricePerDay: body.pricePerDay, imgUrl: body.imgUrl,
    })

    const deleted = await request(app).delete('/equipments/10').set(auth(adminToken))
    expect(deleted.status).toBe(200)
    expect(deleted.body.message).toBe('Equipment deleted')
  })

  test('returns 404 for absent items during update and delete', async () => {
    Equipment.findByPk.mockResolvedValue(null)
    const update = await request(app).put('/equipments/999').set(auth(adminToken)).send({ name: 'Missing' })
    const remove = await request(app).delete('/equipments/999').set(auth(adminToken))
    expect(update.status).toBe(404)
    expect(remove.status).toBe(404)
  })

  test('returns AI recommendations and validates prompt', async () => {
    const invalid = await request(app).post('/equipments/ai/recommend').set(auth(customerToken)).send({})
    expect(invalid.status).toBe(400)
    const success = await request(app).post('/equipments/ai/recommend').set(auth(customerToken)).send({ prompt: 'Kamera untuk vlog' })
    expect(success.status).toBe(200)
    expect(success.body.recommendation).toBe('Canon R6 cocok.')
  })

  test('validates Midtrans token requests and creates a Snap transaction', async () => {
    const invalid = await request(app).post('/equipments/10/midtrans-token').set(auth(customerToken)).send({ rentDays: 0 })
    expect(invalid.status).toBe(400)
    Equipment.findByPk.mockResolvedValueOnce(null)
    const missing = await request(app).post('/equipments/10/midtrans-token').set(auth(customerToken)).send({ rentDays: 1 })
    expect(missing.status).toBe(404)
    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ status: 'Rented' }))
    const unavailable = await request(app).post('/equipments/10/midtrans-token').set(auth(customerToken)).send({ rentDays: 1 })
    expect(unavailable.status).toBe(400)
    const available = makeEquipment()
    Equipment.findByPk.mockResolvedValueOnce(available)
    const success = await request(app).post('/equipments/10/midtrans-token').set(auth(customerToken)).send({ rentDays: 2 })
    expect(success.status).toBe(200)
    expect(success.body.snapToken).toBe('snap-token')
    expect(available.update).toHaveBeenCalledWith(expect.objectContaining({ orderId: expect.stringContaining('RENT-10-2-') }))
  })

  test('rent rejects invalid days, missing equipment, double booking, and unpaid orders', async () => {
    const invalid = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: -1 })
    expect(invalid.status).toBe(400)
    Equipment.findByPk.mockResolvedValueOnce(null)
    const missing = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 1 })
    expect(missing.status).toBe(404)
    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ status: 'Rented' }))
    const booked = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 1 })
    expect(booked.status).toBe(400)
    Equipment.findByPk.mockResolvedValueOnce(makeEquipment())
    const noOrder = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 1 })
    expect(noOrder.status).toBe(400)
  })

  test('rent rejects another user’s order and mismatched payment details', async () => {
    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ orderId: 'RENT-10-1-123' }))
    const wrongOwner = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 2 })
    expect(wrongOwner.status).toBe(403)
    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ orderId: 'RENT-10-2-123' }))
    mockPaymentStatus.mockResolvedValueOnce({ order_id: 'wrong', gross_amount: '1', transaction_status: 'settlement' })
    const mismatch = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 2 })
    expect(mismatch.status).toBe(400)
  })

  test('rent rejects incomplete payment and accepts verified settlement or capture', async () => {
    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ orderId: 'RENT-10-2-123' }))
    mockPaymentStatus.mockResolvedValueOnce({ order_id: 'RENT-10-2-123', gross_amount: '500000', transaction_status: 'pending' })
    const pending = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 2 })
    expect(pending.status).toBe(400)

    const settlementItem = makeEquipment({ orderId: 'RENT-10-2-123' })
    Equipment.findByPk.mockResolvedValueOnce(settlementItem)
    const settlement = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 2 })
    expect(settlement.status).toBe(200)
    expect(settlementItem.update).toHaveBeenCalledWith({ status: 'Rented', rentDays: 2, rentedBy: customer.id })

    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ orderId: 'RENT-10-2-123' }))
    mockPaymentStatus.mockResolvedValueOnce({
      order_id: 'RENT-10-2-123', gross_amount: '500000', transaction_status: 'capture', fraud_status: 'accept',
    })
    const capture = await request(app).patch('/equipments/10/rent').set(auth(customerToken)).send({ rentDays: 2 })
    expect(capture.status).toBe(200)
  })

  test('returns equipment only for renter or admin', async () => {
    Equipment.findByPk.mockResolvedValueOnce(null)
    const missing = await request(app).patch('/equipments/10/return').set(auth(customerToken))
    expect(missing.status).toBe(404)

    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ status: 'Rented', rentedBy: admin.id }))
    const forbidden = await request(app).patch('/equipments/10/return').set(auth(customerToken))
    expect(forbidden.status).toBe(403)

    const returnedByRenter = makeEquipment({ status: 'Rented', rentedBy: customer.id, rentDays: 2, orderId: 'old' })
    Equipment.findByPk.mockResolvedValueOnce(returnedByRenter)
    const renterResponse = await request(app).patch('/equipments/10/return').set(auth(customerToken))
    expect(renterResponse.status).toBe(200)
    expect(returnedByRenter.update).toHaveBeenCalledWith({ status: 'Available', rentDays: 0, orderId: null, rentedBy: null })

    Equipment.findByPk.mockResolvedValueOnce(makeEquipment({ status: 'Rented', rentedBy: customer.id }))
    const adminResponse = await request(app).patch('/equipments/10/return').set(auth(adminToken))
    expect(adminResponse.status).toBe(200)
  })
})
