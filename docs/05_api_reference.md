HEALTH
GET /health
Checks that the API server is running
Auth: Public
Response 200 OK

TICKETS
POST /tickets
Creates new ticket (status always starts as open)
Auth: Required (requester, agent, admin)
Request Body:
{
    "title": "Cannot access office VPN",
    "description": "Getting error after password reset",
    "category": "network",
    "priority": "high"
}

Response 201 Created:
{
    "id": 1,
    "title": "Cannot access office VPN",
    "description": "Getting error after password reset",
    "category": "network",
    "priority": "high",
    "status": "open",
    "requester_id": 2,
    "assignee_id": null,
    "created_at": "2026-12-07"
}

Error responses:
400 Bad Request - missing or invalid fields
401 Unauthorized - not logged in

GET /tickets
Lists tickets visible to the user (requesters only see their own; agents/admins see all.)
Auth: Required
Query Parameters:
status
priority
search - match on the titl (or partial)
page

Example requests:
GET /tickets?status=open&priority=high&page=1
Response 200 OK:
{
  "tickets": [
    {
      "id": 42,
      "title": "Cannot connect to office VPN",
      "category": "network",
      "priority": "high",
      "status": "open",
      "requester_id": 7,
      "assignee_id": null,
      "created_at": "2026-12-07"
    }
  ],
  "page": 1,
  "total": 1
}

AUTH
POST /auth/login - done
Login using valid credentials
Auth: Public
Request body:
{
    "email": "johndoe@gmail.com",
    "password": "default-password"
}

Response 200 OK:
{
    "user": {
        "id": 2,
        "name": "John Doe",
        "email": "johndoe@gmail.com",
        "role": "requester"
    }
}

error responses:
400 Bad request: missing email or password
401 Unauthorized: invalid email or password
403 Forbidden: account is disabled

POST /auth/logout - done
End current user's session
Auth: required
Request body: none
Response 200 OK
{
    "message": "Logged out"
}

GET /auth/me - done
Return current user's logged in account and display role
Auth: required
Response 200 OK:
{
    "id": 2,
    "name": "John Doe",
    "email": "johndoe@gmail.com",
    "role": "requester"
}

Error responses:
401 Unauthorized: not logged in

USERS - done
POST /users
Create an account
Auth: Admin only
Request body:
{
    "name": "John Doe",
    "email": "johndoe@gmail.com",
    "password": "default-password",
    "role": "agent"
}

Response 201 - Created
{
    "id": 2,
    "name": "John Doe",
    "email": "johndoe@gmail.com",
    "password": "default-password",
    "role": "agent",
    "is_active": true,
    "created_at": "2026-12-07"
}

Error response: 
400 Bad request - missing fields or invalid input
401 Unauthorized - not logged in
403 Forbidden - logged in but not admin account
409 Conflict - email already exists

GET /users 
List all accounts
Auth: required admin only
Response 200 OK: List all users

PATCH /users/:id
Update role or disable/enable account
Auth: required admin only
Request body:
{
    "role": "agent",
    "is_active": false
}

Response 200 OK - updated user

Error response
400 Bad request: invalid role or is_active value, disabling your own account
401 Unauthorized
404 Not Found: User id doesnt exist