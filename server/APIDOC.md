# LensRent Server API

LensRent menyediakan API untuk autentikasi pengguna, pengelolaan unit kamera/lensa, rekomendasi berbasis AI, dan penyewaan dengan Midtrans.

## Base URL

```text
http://localhost:3000
```

Semua request dan response menggunakan JSON kecuali disebutkan lain. Endpoint `/login`, `/register`, dan `/google-login` bersifat publik. Endpoint `/equipments` dan turunannya memerlukan autentikasi Bearer; perubahan katalog memerlukan role `admin`.

## Global Error Responses

Error berikut dapat dikembalikan oleh endpoint mana pun. Isi `message` bergantung pada kondisi dan validasi.

**400 Bad Request**

```json
{ "message": "Invalid Input" }
```

Pesan lain yang mungkin: `Bad Request`, `Email already registered`, `Email is required`, `Invalid email format`, `Password must be at least 5 characters`, `Prompt is required`, `rentDays must be at least 1`, `Equipment is not available`, `Equipment is already rented`, `Create a payment transaction first`, `Payment details do not match this rental`, dan `Payment has not been completed`.

**401 Unauthorized**

```json
{ "message": "You need to login first" }
```

Login dengan kredensial yang salah mengembalikan:

```json
{ "message": "Invalid email or password" }
```

**403 Forbidden**

```json
{ "message": "You have no access" }
```

**404 Not Found**

```json
{ "message": "Data not found" }
```

**500 Internal Server Error**

```json
{ "message": "Internal Server Error" }
```

## Authentication

### 1. Register

`POST /register` — membuat akun customer. Password disimpan dalam bentuk hash.

**Headers:** `Content-Type: application/json`

**Request body:**

```json
{ "email": "rani@example.com", "password": "kamera123" }
```

**201 Created:**

```json
{ "id": 1, "email": "rani@example.com", "role": "customer" }
```

### 2. Login

`POST /login` — masuk dengan email dan password.

**Headers:** `Content-Type: application/json`

**Request body:**

```json
{ "email": "rani@example.com", "password": "kamera123" }
```

**200 OK:**

```json
{ "access_token": "<JWT>", "id": 1, "email": "rani@example.com", "role": "customer" }
```

### 3. Google Login

`POST /google-login` — verifikasi Google ID token dan membuat akun customer bila email belum terdaftar.

**Headers:** `Content-Type: application/json`

**Request body:**

```json
{ "googleToken": "<Google ID token>" }
```

**200 OK:**

```json
{ "access_token": "<JWT>", "id": 1, "email": "rani@example.com", "role": "customer" }
```

## Equipment Endpoints

Untuk semua endpoint di bagian ini, kirim header:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

### 4. Get All Equipment

`GET /equipments` — mendapatkan daftar unit. Filter opsional: `category` dan `status`.

**Request body:** tidak ada.

**200 OK:** array Equipment; setiap item dapat menyertakan `renter` dengan `id` dan `email`.

```json
[{ "id": 1, "name": "Canon EOS R6", "category": "Camera", "description": "Mirrorless camera", "pricePerDay": 250000, "imgUrl": "https://example.com/camera.jpg", "status": "Available", "rentDays": 0, "renter": null }]
```

### 5. Get Equipment by ID

`GET /equipments/:id` — mendapatkan satu unit.

**Request body:** tidak ada.

**200 OK:** satu objek Equipment, dengan `renter` bila sedang disewa.

```json
{ "id": 1, "name": "Canon EOS R6", "category": "Camera", "description": "Mirrorless camera", "pricePerDay": 250000, "imgUrl": "https://example.com/camera.jpg", "status": "Available", "rentDays": 0, "renter": null }
```

### 6. Create Equipment

`POST /equipments` — membuat unit. Hanya admin.

**Request body:**

```json
{ "name": "Canon EOS R6", "category": "Camera", "description": "Mirrorless camera", "pricePerDay": 250000, "imgUrl": "https://example.com/camera.jpg" }
```

**201 Created:** objek Equipment yang dibuat.

### 7. Update Equipment

`PUT /equipments/:id` — memperbarui detail katalog. Hanya admin.

**Request body:** sama seperti Create Equipment.

**200 OK:** objek Equipment setelah diperbarui.

### 8. Delete Equipment

`DELETE /equipments/:id` — menghapus unit. Hanya admin.

**Request body:** tidak ada.

**200 OK:**

```json
{ "message": "Equipment deleted" }
```

### 9. AI Recommend

`POST /equipments/ai/recommend` — meminta rekomendasi untuk kebutuhan dan budget.

**Request body:**

```json
{ "prompt": "Kamera untuk video perjalanan, budget Rp300.000 per hari" }
```

**200 OK:**

```json
{ "recommendation": "Canon EOS R6 cocok untuk kebutuhan video perjalanan." }
```

### 10. Create Midtrans Token

`POST /equipments/:id/midtrans-token` — membuat transaksi pembayaran untuk unit tersedia.

**Request body:**

```json
{ "rentDays": 2 }
```

**200 OK:**

```json
{ "snapToken": "<Midtrans Snap token>", "orderId": "RENT-1-1-<timestamp>" }
```

### 11. Rent Equipment

`PATCH /equipments/:id/rent` — menyelesaikan penyewaan setelah pembayaran terverifikasi.

**Request body:**

```json
{ "rentDays": 2 }
```

**200 OK:**

```json
{ "message": "Equipment rented successfully", "data": { "id": 1, "status": "Rented", "rentDays": 2, "rentedBy": 1 } }
```

### 12. Return Equipment

`PATCH /equipments/:id/return` — mengembalikan unit. Hanya penyewa unit atau admin.

**Request body:** tidak ada.

**200 OK:**

```json
{ "message": "Equipment returned successfully", "data": { "id": 1, "status": "Available", "rentDays": 0, "rentedBy": null } }
```
