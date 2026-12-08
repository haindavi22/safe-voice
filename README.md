# Safe Voice 💜

Safe Voice is a web-based support interface concept designed to provide
a private-feeling space where users can express how they are feeling,
access basic emotional-support interactions, and find emergency helpline
options.

This repository currently includes the JavaScript interaction logic in
`main.js`. The script supports the SOS flow, keyword-based risk
indicators, a supportive chat interface, voice-note recording, a
breathing exercise, anonymous session tokens, an incident-report
confirmation, therapy-session booking UI, and a sample admin alert
dashboard.

> **Important:** This is a front-end prototype, not a verified
> emergency-response or clinical service. The current JavaScript uses
> browser storage and mock/demo interactions in several places. It does
> not, by itself, send alerts to a real support team, provide
> professional counselling, or guarantee emergency assistance. Do not
> rely on it in an emergency.

## Features

-   **SOS interaction:** Opens an SOS modal with a 10-second countdown
    and displays emergency contact options.
-   **Location request:** Uses the browser Geolocation API when
    available and permitted by the user.
-   **Keyword-based risk indication:** Checks entered chat text against
    crisis, high-risk, and concern keyword lists, then updates a visual
    risk meter.
-   **Supportive chat interface:** Displays predefined responses based
    on the detected risk category and selected keywords.
-   **Voice notes:** Records audio through the browser MediaRecorder API
    and adds a playback control to the chat.
-   **Breathing exercise:** Cycles through guided breathing prompts.
-   **Anonymous session token:** Creates a token and stores it in
    `sessionStorage` for the current browser tab session.
-   **Incident report UI:** Displays a generated case reference after
    the incident form is submitted.
-   **Therapy booking UI:** Shows sample session slots and a booking
    confirmation.
-   **Admin alert dashboard:** Renders sample alert cards for
    demonstration.
-   **Toast notifications and counter animations:** Provides small
    interface feedback and animated statistics.

## Project Structure

The JavaScript file expects matching HTML elements and CSS
classes/variables to exist in the surrounding web pages.

``` text
project-folder/
├── index.html          # Main page (if included in your project)
├── chat.html           # Chat page (if included in your project)
├── main.js             # Main interaction logic
├── style.css           # Styles (if included in your project)
└── README.md
```

The file supplied for this README is `main.js`. The HTML and CSS
filenames above describe a typical arrangement; adjust the structure to
match the files in your repository.

## Technologies and Browser APIs

-   HTML and CSS for the interface (expected by the JavaScript)
-   Vanilla JavaScript
-   `sessionStorage` for session token and demo alert storage
-   Geolocation API for optional location access
-   MediaRecorder API and `getUserMedia()` for voice recording
-   Clipboard API for copying the session token
-   DOM events and timers for interface interactions

## Getting Started

### 1. Clone the repository

``` bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
```

Replace the placeholders with your GitHub repository URL and folder
name.

### 2. Check the project files

Make sure the HTML pages and stylesheet referenced by your project are
present. `main.js` relies on element IDs such as:

-   `sos-btn` and `sos-modal`
-   `chat-messages` and `chat-input`
-   `send-btn` and `voice-btn`
-   `breathe-circle` and `breathe-text`
-   `incident-form` and `case-result`
-   `generate-btn` and `copy-token-btn`
-   `live-alerts`

The JavaScript also expects CSS classes and custom properties for the
interface, including toast, modal, risk, and button styles.

### 3. Run the project

For a simple static front-end project, open the main HTML page using a
local development server. For example, in Visual Studio Code, you can
use the Live Server extension and open the project's `index.html`.

You can also use another local static server. No Node.js backend or
package installation is specified by the supplied `main.js` file.

### 4. Test the interactions

-   Open the SOS dialog and test the countdown and cancel flow.
-   Enter sample text in the chat to see the keyword-based risk
    indicator and response.
-   Allow microphone access to test voice-note recording.
-   Try the breathing exercise control.
-   Generate and copy a session token.
-   Submit the incident form and inspect the displayed case reference.
-   Open the admin page or dashboard area to view the sample alerts, if
    that page is included.

Some browser APIs require a secure context such as `localhost` or HTTPS.
Microphone and location access also require user permission.

## How the Risk Indicator Works

The `analyzeRisk()` function performs simple substring matching against
three keyword groups:

  Level   Label       Description
  ------- ----------- --------------------------------------------------
  4       Crisis      Matches terms in the crisis keyword list
  3       At Risk     Matches terms in the high-risk keyword list
  2       Concerned   Matches terms in the medium-concern keyword list
  1       Safe        No listed keyword is matched

The highest matching category is returned. This is a basic demonstration
rule, not a validated mental-health assessment. It may miss important
situations or classify text incorrectly.

## Important Implementation Notes

The supplied `main.js` indicates that some interactions are
demonstrations rather than production integrations:

-   `triggerAdminAlert()` stores alert objects in the browser's
    `sessionStorage`; it does not contact an administrator or remote
    server.
-   `loadAdminAlerts()` displays hard-coded sample alerts.
-   The SOS flow updates the page and stores a local alert. It does not
    establish that emergency services or a support team have received a
    notification.
-   The incident form generates a case reference in the browser; no
    persistent case-management service is shown.
-   Therapy booking displays a confirmation in the interface; no real
    scheduling service is shown.
-   The chat replies are predefined responses. No AI model or human
    counsellor connection is implemented in this JavaScript file.
-   The voice-note flow records audio locally in the browser and creates
    a temporary object URL. The supplied code does not upload the
    recording.
-   Session tokens and demo alerts are stored in `sessionStorage`, which
    is temporary browser-session storage and is not a secure identity or
    case-management system.

## Privacy and Safety

Before using this project with real users:

1.  Do not describe the prototype as anonymous, confidential, or secure
    until those properties have been reviewed and implemented end to
    end.
2.  Add a secure backend for authentication (if needed), case handling,
    alert delivery, and any data that must persist.
3.  Obtain clear consent before requesting location or microphone
    access, and explain how any collected data will be used.
4.  Protect sensitive data in transit and at rest, define retention and
    deletion rules, and restrict staff access.
5.  Validate emergency workflows with qualified professionals and test
    them thoroughly.
6.  Display accurate, locally verified helpline information and make
    clear that users should contact emergency services directly when in
    immediate danger.

If someone is in immediate danger, they should contact local emergency
services directly rather than relying on this prototype.

## Future Improvements

-   Connect SOS and risk alerts to a secure backend and verified
    responder workflow.
-   Replace keyword-only risk detection with a carefully evaluated,
    safety-reviewed approach and human escalation.
-   Implement secure case tracking and persistent storage where
    appropriate.
-   Integrate a real appointment scheduling service for counselling
    sessions.
-   Add accessibility improvements, multilingual support, and responsive
    testing.
-   Add automated tests for SOS, chat, recording, token, and form flows.
-   Add clear privacy notices, consent flows, and data-retention
    controls.
