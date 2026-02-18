# End-to-End Test Cases - Internal LLM Evaluation Chatbot

**Project:** Internal LLM Evaluation Chatbot  
**Version:** 1.0  
**Date:** January 2025  
**Test Coverage:** Functional, Integration, Security, Performance, Production Readiness

---

## Table of Contents
1. [Authentication & Authorization Tests](#1-authentication--authorization-tests)
2. [Admin Functionality Tests](#2-admin-functionality-tests)
3. [Model Management Tests](#3-model-management-tests)
4. [Session Management Tests](#4-session-management-tests)
5. [Message & Chat Tests](#5-message--chat-tests)
6. [Feedback System Tests](#6-feedback-system-tests)
7. [Error Handling & Edge Cases](#7-error-handling--edge-cases)
8. [Integration Tests](#8-integration-tests)
9. [Performance Tests](#9-performance-tests)
10. [Security Tests](#10-security-tests)
11. [Production Readiness Tests](#11-production-readiness-tests)

---

## 1. Authentication & Authorization Tests

### TC-AUTH-001: Successful Admin Login
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Admin user exists in database
- Backend server is running
- Frontend is accessible

**Test Steps:**
1. Navigate to login page
2. Enter valid admin username
3. Enter valid admin password
4. Click "Login" button

**Expected Results:**
- User is redirected to `/admin` page
- JWT token is stored in localStorage
- User info (id, username, role) is stored
- Admin panel is displayed
- No error messages shown

---

### TC-AUTH-002: Successful Regular User Login
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Regular user account exists (created by admin)
- Backend server is running

**Test Steps:**
1. Navigate to login page
2. Enter valid regular user username
3. Enter valid password
4. Click "Login"

**Expected Results:**
- User redirected to `/dashboard` (not `/admin`)
- JWT token stored in localStorage
- User role is "user"
- Dashboard shows sessions list
- No admin panel access

---

### TC-AUTH-003: Login with Invalid Credentials
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Navigate to login page
2. Enter invalid username
3. Enter any password
4. Click "Login"

**Expected Results:**
- Error message displayed: "Invalid username or password"
- User remains on login page
- No token stored
- No redirect occurs

---

### TC-AUTH-004: Login with Empty Fields
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Navigate to login page
2. Leave username empty
3. Leave password empty
4. Click "Login"

**Expected Results:**
- Validation error: "Username is required"
- Validation error: "Password is required"
- Form does not submit
- No API call made

---

### TC-AUTH-005: Login with Short Username
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Enter username with less than 3 characters
2. Enter valid password
3. Click "Login"

**Expected Results:**
- Client-side validation: "Username must be at least 3 characters long"
- Form does not submit

---

### TC-AUTH-006: JWT Token Expiration Handling
**Priority:** High  
**Type:** Security  
**Preconditions:**
- User is logged in
- Token expiration time is set (default 1440 minutes)

**Test Steps:**
1. Login successfully
2. Wait for token expiration (or manually expire token)
3. Try to access protected endpoint

**Expected Results:**
- 401 Unauthorized response
- User redirected to login page
- Token removed from localStorage
- Error message shown

---

### TC-AUTH-007: Access Admin Page as Regular User
**Priority:** High  
**Type:** Security  
**Preconditions:**
- Regular user is logged in

**Test Steps:**
1. Login as regular user
2. Manually navigate to `/admin` URL

**Expected Results:**
- Access denied message displayed
- Redirect to dashboard
- Admin functions not accessible

---

### TC-AUTH-008: Access Protected Endpoints Without Token
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Clear localStorage (no token)
2. Try to access `/api/sessions` endpoint directly

**Expected Results:**
- 401 Unauthorized response
- Error detail: "Not authenticated"
- No data returned

---

### TC-AUTH-009: Token Refresh on Page Reload
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- User is logged in

**Test Steps:**
1. Login successfully
2. Reload the page
3. Check if user remains logged in

**Expected Results:**
- Token loaded from localStorage
- User info restored
- Appropriate page displayed (admin/dashboard)
- No login prompt

---

### TC-AUTH-010: Logout Functionality
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- User is logged in

**Test Steps:**
1. Click "Logout" button
2. Verify localStorage cleared
3. Verify redirect to login

**Expected Results:**
- Token removed from localStorage
- User info removed
- Redirected to login page
- Cannot access protected routes

---

## 2. Admin Functionality Tests

### TC-ADMIN-001: Create Regular User Account
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Admin is logged in
- On Admin page

**Test Steps:**
1. Fill in username (min 3 chars)
2. Fill in valid email
3. Fill in password (min 5 chars)
4. Select role: "user"
5. Click "Create User"

**Expected Results:**
- Success message: "User created successfully!"
- Form resets
- User appears in database
- User can login with new credentials

---

### TC-ADMIN-002: Create Admin User Account
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Admin is logged in

**Test Steps:**
1. Fill in username
2. Fill in email
3. Fill in password
4. Select role: "admin"
5. Click "Create User"

**Expected Results:**
- User created successfully
- New admin can login
- New admin has admin privileges

---

### TC-ADMIN-003: Create User with Duplicate Username
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- User "testuser" already exists

**Test Steps:**
1. Try to create user with username "testuser"
2. Fill other required fields
3. Submit form

**Expected Results:**
- Error: "Username already exists"
- User not created
- Form retains entered data

---

### TC-ADMIN-004: Create User with Duplicate Email
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Email "test@example.com" already exists

**Test Steps:**
1. Try to create user with email "test@example.com"
2. Fill other required fields
3. Submit form

**Expected Results:**
- Error: "Email already exists"
- User not created

---

### TC-ADMIN-005: Create User with Invalid Email Format
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Enter invalid email (e.g., "notanemail")
2. Fill other fields
3. Submit form

**Expected Results:**
- Client-side validation: "Invalid email format"
- Form does not submit
- No API call made

---

### TC-ADMIN-006: Create User with Short Password
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Enter password less than 5 characters
2. Fill other fields
3. Submit form

**Expected Results:**
- Validation error: "Password must be at least 5 characters long"
- Form does not submit

---

### TC-ADMIN-007: Create User with Long Password
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Enter password > 128 characters
2. Fill other fields
3. Submit form

**Expected Results:**
- Validation error: "Password must be less than 128 characters"
- Form does not submit

---

### TC-ADMIN-008: Regular User Cannot Access Admin Endpoints
**Priority:** Critical  
**Type:** Security  
**Preconditions:**
- Regular user is logged in

**Test Steps:**
1. Try to POST to `/api/admin/users` with regular user token
2. Try to POST to `/api/admin/models` with regular user token

**Expected Results:**
- 403 Forbidden response
- Error: "Admin access required"
- No user/model created

---

### TC-ADMIN-009: Create User - Network Error Handling
**Priority:** Medium  
**Type:** Error Handling  
**Test Steps:**
1. Disconnect network
2. Fill user creation form
3. Submit form

**Expected Results:**
- Error message: "Network error. Please check your connection."
- Form not reset
- User can retry

---

## 3. Model Management Tests

### TC-MODEL-001: Add Groq Model (Testing Provider)
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Admin is logged in
- GROQ_API_KEY is configured

**Test Steps:**
1. Navigate to Admin page
2. Fill model name: "Test Groq Model"
3. Fill model identifier: "llama-3.1-8b-instant"
4. Select provider: "Groq"
5. Leave base URL empty (or placeholder)
6. Fill description (optional)
7. Set max tokens: 4096
8. Click "Add Model"

**Expected Results:**
- Success message: "Model added successfully!"
- Model saved with provider="groq"
- Form resets
- Model appears in active models list

---

### TC-MODEL-002: Add Azure Model
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Admin is logged in
- VLLM_API_KEY is configured

**Test Steps:**
1. Fill model name
2. Fill model identifier
3. Select provider: "Azure"
4. Fill valid base URL: "https://vllm.azure.com/v1"
5. Fill description
6. Set status: "active"
7. Submit form

**Expected Results:**
- Model created successfully
- Provider set to "azure"
- Base URL validated
- Model available for sessions

---

### TC-MODEL-003: Add Model with Duplicate Name
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Model "Llama 3.1 8B" already exists

**Test Steps:**
1. Try to create model with name "Llama 3.1 8B"
2. Fill other fields
3. Submit

**Expected Results:**
- Error: "Model name already exists"
- Model not created

---

### TC-MODEL-004: Add Model with Invalid Base URL (Azure)
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Select provider: "Azure"
2. Enter invalid URL: "not-a-url"
3. Submit form

**Expected Results:**
- Validation error: "Invalid base URL format"
- Form does not submit

---

### TC-MODEL-005: Add Model with Non-HTTP/HTTPS URL
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Select provider: "Azure"
2. Enter URL: "ftp://example.com"
3. Submit form

**Expected Results:**
- Validation error: "Base URL must use http or https protocol"
- Form does not submit

---

### TC-MODEL-006: Add Model with Invalid Max Tokens
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Enter max tokens: 0
2. Submit form

**Expected Results:**
- Validation error: "Max tokens limit must be between 1 and 100000"
- Form does not submit

---

### TC-MODEL-007: Add Model with Max Tokens > 100000
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Enter max tokens: 200000
2. Submit form

**Expected Results:**
- Validation error for exceeding limit
- Form does not submit

---

### TC-MODEL-008: List Active Models (Public Endpoint)
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Multiple models exist (some active, some taken_down)
- User is logged in

**Test Steps:**
1. Call GET `/api/models`
2. Verify response

**Expected Results:**
- Only models with status="active" returned
- Response includes: id, name, description, max_tokens_limit, provider
- Response does NOT include: base_url, model_identifier (security)
- Taken down models not visible

---

### TC-MODEL-009: Model Status - Taken Down Models Hidden
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Model exists with status="taken_down"

**Test Steps:**
1. Create session
2. Check model dropdown

**Expected Results:**
- Taken down model does NOT appear in dropdown
- Only active models visible
- Cannot create session with taken_down model

---

### TC-MODEL-010: Create Session with Taken Down Model (Direct API)
**Priority:** High  
**Type:** Security  
**Preconditions:**
- Model with status="taken_down" exists

**Test Steps:**
1. Try to create session via API with taken_down model_id

**Expected Results:**
- 404 Not Found
- Error: "Model not found or not active"
- Session not created

---

### TC-MODEL-011: Model Name Length Validation
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Enter model name > 100 characters
2. Submit form

**Expected Results:**
- Validation error or database constraint error
- Model not created

---

### TC-MODEL-012: Model Identifier Length Validation
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Enter model identifier > 200 characters
2. Submit form

**Expected Results:**
- Validation error
- Model not created

---

## 4. Session Management Tests

### TC-SESSION-001: Create New Session
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- User is logged in
- At least one active model exists

**Test Steps:**
1. Navigate to Dashboard
2. Click "+ New Session"
3. Select model from dropdown
4. Set temperature: 0.7
5. Set max tokens: 512
6. Optionally set system prompt
7. Optionally set title
8. Click "Create"

**Expected Results:**
- Session created successfully
- Redirected to chat page for new session
- Session appears in sessions list
- Configuration saved correctly

---

### TC-SESSION-002: Create Session Without Model Selection
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Click "+ New Session"
2. Leave model unselected
3. Try to create session

**Expected Results:**
- Validation error: "Please select a model"
- Session not created
- Modal remains open

---

### TC-SESSION-003: Create Session with Invalid Temperature
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Set temperature: -1
2. Try to create session

**Expected Results:**
- Validation error: "Temperature must be between 0 and 2"
- Session not created

---

### TC-SESSION-004: Create Session with Temperature > 2
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Set temperature: 3
2. Try to create session

**Expected Results:**
- Validation error for temperature range
- Session not created

---

### TC-SESSION-005: Create Session with Invalid Max Tokens
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Set max tokens: 0
2. Try to create session

**Expected Results:**
- Validation error: "Max tokens must be between 1 and 100000"
- Session not created

---

### TC-SESSION-006: Create Session with Max Tokens Exceeding Model Limit
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Model has max_tokens_limit: 4096

**Test Steps:**
1. Set max tokens: 10000
2. Create session

**Expected Results:**
- Session created
- Max tokens capped at model limit (4096) when sending messages
- Or validation error if enforced at creation

---

### TC-SESSION-007: List User Sessions
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- User has multiple sessions

**Test Steps:**
1. Navigate to Dashboard
2. View sessions list

**Expected Results:**
- All user's active sessions displayed
- Sessions ordered by most recent (updated_at desc)
- Deleted sessions (is_active=false) not shown
- Each session shows: title, model name, message count, last updated

---

### TC-SESSION-008: Update Session Title
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Session exists

**Test Steps:**
1. Click edit on session
2. Enter new title (max 255 chars)
3. Save

**Expected Results:**
- Title updated successfully
- Changes reflected immediately
- Updated timestamp changed

---

### TC-SESSION-009: Update Session Title - Empty Title
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Edit session
2. Clear title field
3. Save

**Expected Results:**
- Title set to null/empty
- Session still accessible
- No error

---

### TC-SESSION-010: Update Session Title - Too Long
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Edit session
2. Enter title > 255 characters
3. Try to save

**Expected Results:**
- Validation error or truncation
- Title not updated or truncated

---

### TC-SESSION-011: Delete Session (Soft Delete)
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Session exists with messages

**Test Steps:**
1. Click delete on session
2. Confirm deletion

**Expected Results:**
- Confirmation dialog shown
- Session is_active set to false
- Session removed from list
- Messages and feedback preserved in database
- Session not accessible via UI

---

### TC-SESSION-012: Delete Session - Cancel
**Priority:** Low  
**Type:** Functional  
**Test Steps:**
1. Click delete
2. Click "Cancel" in confirmation

**Expected Results:**
- Session not deleted
- Remains in list
- is_active still true

---

### TC-SESSION-013: Access Other User's Session
**Priority:** Critical  
**Type:** Security  
**Preconditions:**
- User A has session with ID 5
- User B is logged in

**Test Steps:**
1. User B tries to access `/chat/5`
2. Or tries GET `/api/sessions/5`

**Expected Results:**
- 404 Not Found or 403 Forbidden
- Error: "Session not found"
- Cannot access other user's data

---

### TC-SESSION-014: Create Session with System Prompt
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Create session
2. Set system prompt: "You are a helpful assistant."
3. Create session
4. Send message

**Expected Results:**
- System prompt included in conversation
- LLM response reflects system prompt
- System prompt in message history

---

### TC-SESSION-015: Session Configuration Immutability
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Session created with specific config

**Test Steps:**
1. Create session with temperature: 0.5
2. Try to update temperature via API

**Expected Results:**
- Configuration cannot be changed
- Only title is editable
- Model cannot be changed

---

## 5. Message & Chat Tests

### TC-MSG-001: Send Message and Receive Response
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Session exists
- Model is active and configured
- LLM service is working (Groq/Azure/Mock)

**Test Steps:**
1. Navigate to chat session
2. Type message: "Hello, how are you?"
3. Click "Send" or press Enter

**Expected Results:**
- User message appears in chat
- Loading state shown while waiting
- Assistant response received
- Response displayed in chat
- Message saved to database
- Sequence numbers correct
- Latency recorded

---

### TC-MSG-002: Send Empty Message
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Leave message input empty
2. Try to send

**Expected Results:**
- Validation error: "Message cannot be empty"
- Message not sent
- No API call made

---

### TC-MSG-003: Send Very Long Message
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Enter message > 10000 characters
2. Try to send

**Expected Results:**
- Validation error: "Message is too long (max 10000 characters)"
- Character counter shows limit
- Message not sent

---

### TC-MSG-004: Send Message with Enter Key
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Type message
2. Press Enter key

**Expected Results:**
- Message sent
- Input cleared
- Response received

---

### TC-MSG-005: Send Message with Shift+Enter (New Line)
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Type message
2. Press Shift+Enter

**Expected Results:**
- New line added to message
- Message not sent
- Can continue typing

---

### TC-MSG-006: Conversation History Preservation
**Priority:** Critical  
**Type:** Functional  
**Preconditions:**
- Session has previous messages

**Test Steps:**
1. Send message 1: "What is Python?"
2. Receive response
3. Send message 2: "Explain more"
4. Check conversation context

**Expected Results:**
- Message 2 includes full conversation history
- LLM has context from previous messages
- All messages in correct sequence
- System prompt included if set

---

### TC-MSG-007: Message Sequence Numbers
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Create new session
2. Send first message
3. Send second message
4. Check sequence numbers in database

**Expected Results:**
- First user message: sequence_number = 1
- First assistant response: sequence_number = 2
- Second user message: sequence_number = 3
- Second assistant response: sequence_number = 4
- No gaps or duplicates

---

### TC-MSG-008: Message Metadata Storage
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Send message
2. Check message metadata in database

**Expected Results:**
- Metadata includes: provider, model, tokens, finish_reason
- Latency_ms recorded
- All fields populated correctly

---

### TC-MSG-009: Send Message to Taken Down Model
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Session created with model
- Model later set to "taken_down"

**Test Steps:**
1. Model status changed to taken_down
2. Try to send message in existing session

**Expected Results:**
- Error: "Model not found or not active"
- Message not sent
- Error displayed to user

---

### TC-MSG-010: Groq API Error Handling
**Priority:** High  
**Type:** Error Handling  
**Preconditions:**
- Groq model configured
- Invalid GROQ_API_KEY

**Test Steps:**
1. Send message with Groq model
2. API returns error

**Expected Results:**
- Error caught and displayed
- Error message: "Groq API authentication failed..."
- User message saved, assistant message not created
- User can retry

---

### TC-MSG-011: Groq Content Filter Response
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Groq model configured
- Query triggers content filter

**Test Steps:**
1. Send message that triggers filter
2. Groq returns "safe" response

**Expected Results:**
- Error detected: "Groq returned 'safe' response..."
- Clear error message displayed
- Suggestion to rephrase query
- Message not saved with "safe" content

---

### TC-MSG-012: Azure/vLLM API Error
**Priority:** High  
**Type:** Error Handling  
**Preconditions:**
- Azure model configured
- Invalid VLLM_API_KEY or endpoint down

**Test Steps:**
1. Send message with Azure model
2. API fails

**Expected Results:**
- Error caught
- Error message displayed
- Graceful error handling
- User can retry

---

### TC-MSG-013: Mock LLM Response
**Priority:** Low  
**Type:** Functional  
**Preconditions:**
- USE_MOCK_LLM = True
- Mock provider model

**Test Steps:**
1. Send message with mock model

**Expected Results:**
- Mock response returned
- Response contains: "🤖 Mock LLM Response"
- User message echoed in response
- Metadata shows "mock" provider

---

### TC-MSG-014: Message Loading State
**Priority:** Medium  
**Type:** UX  
**Test Steps:**
1. Send message
2. Observe UI during response wait

**Expected Results:**
- "Sending..." state shown
- Send button disabled
- Input disabled
- Loading indicator visible
- State clears after response

---

### TC-MSG-015: Multiple Rapid Messages
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Send message 1
2. Immediately send message 2 (before response 1)

**Expected Results:**
- Both messages queued/sent
- Responses received in order
- No race conditions
- Sequence numbers correct

---

### TC-MSG-016: Network Error During Message Send
**Priority:** High  
**Type:** Error Handling  
**Test Steps:**
1. Start sending message
2. Disconnect network mid-request

**Expected Results:**
- Error: "Network error. Please check your connection."
- User message may or may not be saved
- Can retry after reconnection

---

### TC-MSG-017: Max Tokens Enforcement
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Model max_tokens_limit: 2048
- Session config max_tokens: 5000

**Test Steps:**
1. Send message
2. Check actual max_tokens sent to LLM

**Expected Results:**
- Max tokens capped at model limit (2048)
- min(config.max_tokens, model.max_tokens_limit) used
- Response respects limit

---

### TC-MSG-018: Temperature Configuration Applied
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Session created with temperature: 0.3

**Test Steps:**
1. Send message
2. Verify temperature in LLM request

**Expected Results:**
- Temperature: 0.3 sent to LLM
- Response reflects lower temperature (more deterministic)

---

### TC-MSG-019: System Prompt in Conversation
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Session with system prompt: "You are a coding assistant"

**Test Steps:**
1. Send message
2. Check messages array sent to LLM

**Expected Results:**
- First message: {"role": "system", "content": "You are a coding assistant"}
- Followed by user/assistant messages
- System prompt influences responses

---

### TC-MSG-020: Long Response Handling
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Send query that generates long response
2. Check response handling

**Expected Results:**
- Full response received
- Displayed correctly in UI
- Saved to database
- No truncation

---

## 6. Feedback System Tests

### TC-FB-001: Submit Like Feedback
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Assistant message exists

**Test Steps:**
1. Click thumbs up on assistant message
2. Verify feedback saved

**Expected Results:**
- Feedback created with rating="like"
- Thumbs up button highlighted/active
- Feedback saved to database
- Success indicator shown

---

### TC-FB-002: Submit Dislike Feedback
**Priority:** High  
**Type:** Functional  
**Test Steps:**
1. Click thumbs down on assistant message
2. Verify feedback saved

**Expected Results:**
- Feedback created with rating="dislike"
- Thumbs down highlighted
- Feedback saved

---

### TC-FB-003: Submit Feedback with Comment
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Click "Add Comment"
2. Enter comment text
3. Submit feedback

**Expected Results:**
- Comment saved with feedback
- Comment displayed
- Comment retrievable

---

### TC-FB-004: Update Feedback (Like to Dislike)
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Feedback exists with rating="like"

**Test Steps:**
1. Click thumbs down
2. Verify update

**Expected Results:**
- Rating updated to "dislike"
- Previous like removed
- Only one rating per message

---

### TC-FB-005: Update Feedback Comment
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Feedback exists with comment

**Test Steps:**
1. Edit comment
2. Update feedback

**Expected Results:**
- Comment updated
- Previous comment replaced
- Changes saved

---

### TC-FB-006: Delete Feedback
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Feedback exists

**Test Steps:**
1. Delete feedback
2. Verify removal

**Expected Results:**
- Feedback removed from database
- UI updated (no rating shown)
- Can submit new feedback

---

### TC-FB-007: Feedback on User Message (Should Fail)
**Priority:** High  
**Type:** Security  
**Preconditions:**
- User message exists

**Test Steps:**
1. Try to submit feedback on user message

**Expected Results:**
- Error: "Feedback can only be provided for assistant messages"
- Feedback not created
- Or UI doesn't show feedback buttons for user messages

---

### TC-FB-008: Feedback on Other User's Message
**Priority:** Critical  
**Type:** Security  
**Preconditions:**
- User A's session with message
- User B is logged in

**Test Steps:**
1. User B tries to submit feedback on User A's message

**Expected Results:**
- 403 Forbidden
- Error: "Not authorized to provide feedback for this message"
- Feedback not created

---

### TC-FB-009: Duplicate Feedback Prevention
**Priority:** High  
**Type:** Functional  
**Preconditions:**
- Feedback already exists for message

**Test Steps:**
1. Try to create new feedback on same message

**Expected Results:**
- Error: "Feedback already exists for this message"
- Use update endpoint instead
- Or UI prevents duplicate submission

---

### TC-FB-010: Long Comment Validation
**Priority:** Medium  
**Type:** Functional  
**Test Steps:**
1. Enter comment > 1000 characters
2. Submit feedback

**Expected Results:**
- Validation error: "Comment is too long (max 1000 characters)"
- Feedback not submitted

---

### TC-FB-011: Feedback Persistence After Session Delete
**Priority:** Medium  
**Type:** Functional  
**Preconditions:**
- Session with feedback
- Session deleted (soft delete)

**Test Steps:**
1. Delete session
2. Check if feedback still exists in database

**Expected Results:**
- Feedback preserved in database
- Can be queried for analysis
- Data integrity maintained

---

## 7. Error Handling & Edge Cases

### TC-ERROR-001: Database Connection Failure
**Priority:** High  
**Type:** Error Handling  
**Test Steps:**
1. Stop database
2. Try to login

**Expected Results:**
- Graceful error handling
- Error message displayed
- No application crash
- Can retry after DB restart

---

### TC-ERROR-002: Invalid JSON in Request
**Priority:** Medium  
**Type:** Error Handling  
**Test Steps:**
1. Send malformed JSON to API

**Expected Results:**
- 422 Unprocessable Entity
- Clear error message
- No server crash

---

### TC-ERROR-003: Missing Required Fields
**Priority:** High  
**Type:** Validation  
**Test Steps:**
1. Send request without required fields

**Expected Results:**
- 422 Validation Error
- List of missing fields
- Clear error messages

---

### TC-ERROR-004: SQL Injection Attempt
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Enter SQL injection in username field: "admin' OR '1'='1"
2. Try to login

**Expected Results:**
- SQL injection prevented
- Parameterized queries used
- No database compromise
- Invalid login (not successful)

---

### TC-ERROR-005: XSS Attack Attempt
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Enter XSS payload in message: "<script>alert('XSS')</script>"
2. Send message

**Expected Results:**
- Script not executed
- Content sanitized or escaped
- Safe display in UI

---

### TC-ERROR-006: CSRF Protection
**Priority:** High  
**Type:** Security  
**Test Steps:**
1. Try to make request from external site
2. Verify CSRF protection

**Expected Results:**
- CSRF token required or CORS restrictions
- External requests blocked
- Only same-origin requests allowed

---

### TC-ERROR-007: Rate Limiting (If Implemented)
**Priority:** Medium  
**Type:** Performance  
**Test Steps:**
1. Send many rapid requests

**Expected Results:**
- Rate limit enforced
- 429 Too Many Requests after limit
- Clear error message
- Retry after delay

---

### TC-ERROR-008: Large Payload Handling
**Priority:** Medium  
**Type:** Performance  
**Test Steps:**
1. Send very large message (close to 10K limit)

**Expected Results:**
- Request processed successfully
- No timeout
- Response received

---

### TC-ERROR-009: Concurrent Session Creation
**Priority:** Medium  
**Type:** Concurrency  
**Test Steps:**
1. Create multiple sessions simultaneously

**Expected Results:**
- All sessions created successfully
- No race conditions
- Correct user_id assignment
- No data corruption

---

### TC-ERROR-010: Session Deletion During Active Chat
**Priority:** Medium  
**Type:** Edge Case  
**Preconditions:**
- User has chat page open
- Session active

**Test Steps:**
1. Delete session from another tab/device
2. Try to send message in original tab

**Expected Results:**
- Error: "Session not found"
- User notified
- Redirect to dashboard or error page

---

## 8. Integration Tests

### TC-INT-001: Complete User Flow - Admin to Regular User
**Priority:** Critical  
**Type:** Integration  
**Test Steps:**
1. Admin logs in
2. Admin creates regular user
3. Admin creates model
4. Admin logs out
5. Regular user logs in
6. Regular user creates session
7. Regular user sends message
8. Regular user submits feedback

**Expected Results:**
- All steps complete successfully
- Data flows correctly
- No errors in flow
- All data persisted

---

### TC-INT-002: Multi-User Concurrent Access
**Priority:** High  
**Type:** Integration  
**Preconditions:**
- Multiple users exist

**Test Steps:**
1. User A creates session
2. User B creates session (same time)
3. Both send messages simultaneously
4. Both submit feedback

**Expected Results:**
- No conflicts
- Data integrity maintained
- Each user sees only their data
- No cross-user data leakage

---

### TC-INT-003: Model Status Change Impact
**Priority:** High  
**Type:** Integration  
**Preconditions:**
- Active session with model
- Model in use

**Test Steps:**
1. Admin takes down model (status=taken_down)
2. User tries to send message in existing session

**Expected Results:**
- Error: "Model not found or not active"
- User notified
- Existing messages preserved
- Cannot create new sessions with model

---

### TC-INT-004: Provider Switching (Groq to Azure)
**Priority:** Medium  
**Type:** Integration  
**Preconditions:**
- Groq model configured
- Azure model configured

**Test Steps:**
1. Create session with Groq model
2. Send message (uses Groq)
3. Create session with Azure model
4. Send message (uses Azure)

**Expected Results:**
- Both work correctly
- Correct provider used
- Responses received
- Metadata shows correct provider

---

### TC-INT-005: Session with Multiple Messages
**Priority:** High  
**Type:** Integration  
**Test Steps:**
1. Create session
2. Send 10 messages in sequence
3. Verify conversation history
4. Check all messages saved

**Expected Results:**
- All messages in correct order
- Conversation context maintained
- Sequence numbers correct
- All responses received

---

### TC-INT-006: Feedback Workflow
**Priority:** High  
**Type:** Integration  
**Test Steps:**
1. Send message
2. Submit like feedback
3. Update to dislike
4. Add comment
5. Update comment
6. Delete feedback
7. Submit new feedback

**Expected Results:**
- All operations succeed
- Data persisted correctly
- UI updates reflect changes
- No duplicate feedback

---

## 9. Performance Tests

### TC-PERF-001: Login Response Time
**Priority:** Medium  
**Type:** Performance  
**Test Steps:**
1. Measure time from login click to redirect

**Expected Results:**
- Response time < 2 seconds
- Acceptable for production

---

### TC-PERF-002: Session List Load Time
**Priority:** Medium  
**Type:** Performance  
**Preconditions:**
- User has 100+ sessions

**Test Steps:**
1. Load dashboard
2. Measure time to display sessions

**Expected Results:**
- Load time < 3 seconds
- Pagination or lazy loading if needed

---

### TC-PERF-003: Message Send Response Time
**Priority:** High  
**Type:** Performance  
**Test Steps:**
1. Send message
2. Measure time to receive response

**Expected Results:**
- Response time depends on LLM provider
- Groq: < 5 seconds typically
- Azure: < 30 seconds typically
- Timeout handling if exceeds limit

---

### TC-PERF-004: Large Conversation History
**Priority:** Medium  
**Type:** Performance  
**Preconditions:**
- Session with 50+ messages

**Test Steps:**
1. Load chat page
2. Measure render time

**Expected Results:**
- Page loads < 2 seconds
- Messages render efficiently
- Virtual scrolling if needed

---

### TC-PERF-005: Database Query Performance
**Priority:** Medium  
**Type:** Performance  
**Test Steps:**
1. Query sessions with large dataset
2. Measure query time

**Expected Results:**
- Queries optimized with indexes
- Response time < 1 second
- No N+1 query problems

---

### TC-PERF-006: Concurrent Message Sends
**Priority:** Medium  
**Type:** Performance  
**Test Steps:**
1. Send 10 messages simultaneously from different sessions

**Expected Results:**
- All processed
- No timeouts
- Responses received
- No performance degradation

---

## 10. Security Tests

### TC-SEC-001: JWT Token Validation
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Modify JWT token
2. Try to access protected endpoint

**Expected Results:**
- Invalid token rejected
- 401 Unauthorized
- User logged out

---

### TC-SEC-002: Password Hashing
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Create user
2. Check database for password

**Expected Results:**
- Password hashed (bcrypt)
- Plain text password not stored
- Hash not reversible

---

### TC-SEC-003: SQL Injection in All Input Fields
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Try SQL injection in username, email, message, etc.

**Expected Results:**
- All inputs sanitized
- Parameterized queries used
- No SQL execution
- Safe error messages

---

### TC-SEC-004: XSS in User Inputs
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Enter XSS payloads in all text fields
2. Submit and view

**Expected Results:**
- Scripts not executed
- Content escaped/sanitized
- Safe rendering

---

### TC-SEC-005: Authorization Bypass Attempts
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Regular user tries admin endpoints
2. User tries to access other user's data
3. User tries to modify other user's feedback

**Expected Results:**
- All unauthorized access blocked
- 403 Forbidden responses
- Proper error messages
- No data leakage

---

### TC-SEC-006: API Key Exposure
**Priority:** Critical  
**Type:** Security  
**Test Steps:**
1. Check if API keys exposed in:
   - Frontend code
   - API responses
   - Error messages
   - Logs

**Expected Results:**
- No API keys in frontend
- Keys only in backend .env
- Not in error messages
- Not in logs

---

### TC-SEC-007: CORS Configuration
**Priority:** High  
**Type:** Security  
**Test Steps:**
1. Try to access API from unauthorized origin

**Expected Results:**
- CORS restrictions enforced
- Only allowed origins can access
- Proper CORS headers

---

### TC-SEC-008: Input Length Limits
**Priority:** Medium  
**Type:** Security  
**Test Steps:**
1. Try to send extremely long inputs
2. Check for DoS vulnerabilities

**Expected Results:**
- Length limits enforced
- No DoS via large payloads
- Reasonable limits set

---

### TC-SEC-009: Session Hijacking Prevention
**Priority:** High  
**Type:** Security  
**Test Steps:**
1. Steal JWT token
2. Try to use from different IP/device

**Expected Results:**
- Token validation works
- Consider IP binding if needed
- Token expiration enforced

---

### TC-SEC-010: Sensitive Data in Responses
**Priority:** High  
**Type:** Security  
**Test Steps:**
1. Check API responses for:
   - Password hashes
   - API keys
   - Internal IDs
   - Database structure

**Expected Results:**
- No sensitive data exposed
- Only necessary fields returned
- Proper data masking

---

## 11. Production Readiness Tests

### TC-PROD-001: Environment Variable Configuration
**Priority:** Critical  
**Type:** Production  
**Test Steps:**
1. Verify all required env vars set:
   - DATABASE_URL
   - JWT_SECRET
   - GROQ_API_KEY / VLLM_API_KEY
   - CORS_ORIGINS
   - PORT

**Expected Results:**
- All variables configured
- No default/placeholder values
- Secure values used

---

### TC-PROD-002: Database Migration
**Priority:** Critical  
**Type:** Production  
**Test Steps:**
1. Run migrations on clean database
2. Verify schema created correctly

**Expected Results:**
- All tables created
- Indexes created
- Constraints applied
- No errors

---

### TC-PROD-003: Initial Admin User Creation
**Priority:** Critical  
**Type:** Production  
**Test Steps:**
1. Run create_admin.py script
2. Verify admin user created

**Expected Results:**
- Admin user exists
- Can login
- Has admin role
- Password change recommended

---

### TC-PROD-004: Model Seeding
**Priority:** Medium  
**Type:** Production  
**Test Steps:**
1. Run seed_models.py (optional)
2. Verify models created

**Expected Results:**
- Models created if script run
- Models have correct status
- Can be used in sessions

---

### TC-PROD-005: Error Logging
**Priority:** High  
**Type:** Production  
**Test Steps:**
1. Trigger various errors
2. Check error logging

**Expected Results:**
- Errors logged appropriately
- Sensitive data not in logs
- Log levels configured
- Log rotation if needed

---

### TC-PROD-006: Health Check Endpoint
**Priority:** Medium  
**Type:** Production  
**Test Steps:**
1. Check if health endpoint exists
2. Verify response

**Expected Results:**
- Health endpoint returns status
- Database connectivity checked
- Service status reported

---

### TC-PROD-007: Production Database Backup
**Priority:** Critical  
**Type:** Production  
**Test Steps:**
1. Verify backup strategy
2. Test restore procedure

**Expected Results:**
- Regular backups configured
- Restore procedure tested
- Backup verification

---

### TC-PROD-008: SSL/TLS Configuration
**Priority:** Critical  
**Type:** Production  
**Test Steps:**
1. Verify HTTPS enabled
2. Check certificate validity

**Expected Results:**
- HTTPS enforced
- Valid SSL certificate
- No HTTP allowed in production

---

### TC-PROD-009: API Documentation
**Priority:** Medium  
**Type:** Production  
**Test Steps:**
1. Access /docs endpoint
2. Verify API documentation

**Expected Results:**
- Swagger/OpenAPI docs available
- All endpoints documented
- Examples provided
- Auth requirements clear

---

### TC-PROD-010: Monitoring & Alerting
**Priority:** High  
**Type:** Production  
**Test Steps:**
1. Verify monitoring setup
2. Check alerting configuration

**Expected Results:**
- Application metrics collected
- Error rate monitored
- Performance metrics tracked
- Alerts configured for critical issues

---

### TC-PROD-011: Load Testing
**Priority:** High  
**Type:** Performance  
**Test Steps:**
1. Simulate 100 concurrent users
2. Measure system performance

**Expected Results:**
- System handles load
- Response times acceptable
- No crashes
- Graceful degradation

---

### TC-PROD-012: Data Retention Policy
**Priority:** Medium  
**Type:** Production  
**Test Steps:**
1. Verify data retention strategy
2. Check cleanup procedures

**Expected Results:**
- Retention policy defined
- Cleanup procedures documented
- Compliance with requirements

---

## Test Execution Checklist

### Pre-Testing Setup
- [ ] Database initialized and migrated
- [ ] Admin user created
- [ ] Test users created (admin + regular)
- [ ] Test models configured (Groq + Azure + Mock)
- [ ] Environment variables configured
- [ ] Backend server running
- [ ] Frontend server running
- [ ] API documentation accessible

### Test Environment
- [ ] Clean test database
- [ ] Test data seeded
- [ ] Network connectivity verified
- [ ] LLM API keys configured
- [ ] Browser console open for errors
- [ ] Network tab open for API calls

### Test Execution Order
1. Authentication tests (TC-AUTH-001 to TC-AUTH-010)
2. Admin functionality (TC-ADMIN-001 to TC-ADMIN-009)
3. Model management (TC-MODEL-001 to TC-MODEL-012)
4. Session management (TC-SESSION-001 to TC-SESSION-015)
5. Message & chat (TC-MSG-001 to TC-MSG-020)
6. Feedback system (TC-FB-001 to TC-FB-011)
7. Error handling (TC-ERROR-001 to TC-ERROR-010)
8. Integration tests (TC-INT-001 to TC-INT-006)
9. Performance tests (TC-PERF-001 to TC-PERF-006)
10. Security tests (TC-SEC-001 to TC-SEC-010)
11. Production readiness (TC-PROD-001 to TC-PROD-012)

### Test Reporting
- Document all test results
- Note any failures with screenshots/logs
- Track bug severity (Critical/High/Medium/Low)
- Verify fixes and retest
- Maintain test execution log

---

## Notes

- **Priority Levels:**
  - Critical: Must pass for production
  - High: Important for production
  - Medium: Should pass, nice to have
  - Low: Optional, edge cases

- **Test Types:**
  - Functional: Feature works as expected
  - Integration: Multiple components work together
  - Performance: System handles load
  - Security: System is secure
  - Production: Ready for deployment

- **Test Data:**
  - Use consistent test data
  - Clean up after tests
  - Use test-specific users/models
  - Avoid production data in tests

---

**Total Test Cases: 150+**  
**Coverage: Authentication, Authorization, CRUD Operations, Error Handling, Security, Performance, Production Readiness**
