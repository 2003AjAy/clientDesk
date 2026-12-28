# Backend Setup

## 1. Environment Variables
Create a `.env` file in the `server/` directory with the following content:

Copy `.env.example` to `.env` in the `server/` directory and fill it in:

```
PORT=5000
DATABASE_URL=your_neondb_connection_string_here
JWT_SECRET=replace_with_a_long_random_string
```
Replace `your_neondb_connection_string_here` with your actual NeonDB connection string.
`JWT_SECRET` is required: the server refuses to start without it. Generate one with
`openssl rand -hex 32`. Never commit `.env`.

## 2. Install Dependencies
```
npm install
```

## 3. Run the Server
```
npm run dev
```

The server will start on the port specified in `.env` (default: 5000). 
## 4. Create the first admin

There is no public sign-up. Create the first admin from the command line:

```
npm run create-user -- --name "Your Name" --email you@example.com --role admin
```

After that, an admin can create more accounts through `POST /api/auth/signup`
(admin token required).

## Access rules

| Endpoint | Who can call it |
|---|---|
| `POST /api/submit` (inquiry form) | Anyone |
| `POST /api/auth/login` | Anyone |
| Project, notes and timeline reads and writes | Any signed-in user |
| `PUT /api/projects/:id/status`, `DELETE /api/projects/:id` | Admins only |
| `POST /api/auth/signup` (create account) | Admins only |
