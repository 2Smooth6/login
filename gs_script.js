// 1. Go to script.google.com and create a new project.
// 2. Copy and paste this entire script into the editor and save it.
// 3. Go to your Google Sheet. Go to Extensions > Apps Script. This will open the script editor.
// 4. In the script editor, click on 'Deploy' > 'New deployment'.
// 5. For 'Select type', choose 'Web app'.
// 6. In the 'Description' field, you can add a note like 'Login Form Handler'.
// 7. For 'Execute as', select 'Me'.
// 8. For 'Who has access', select 'Anyone'. **This is important for the form to be able to communicate with the script.**
// 9. Click 'Deploy'.
// 10. Authorize the script when prompted.
// 11. Copy the 'Web app URL' that is provided. You will need this for the `app.js` file.

// IMPORTANT: Replace 'YOUR_GOOGLE_SHEET_URL' with the actual URL of your Google Sheet.
const SHEET_URL = 'YOUR_GOOGLE_SHEET_URL';
const SHEET_NAME = 'Sheet1'; // Or whatever you named your sheet

function doPost(e) {
  let response;
  try {
    const body = JSON.parse(e.postData.contents);
    const { email, password } = body;

    const sheet = SpreadsheetApp.openByUrl(SHEET_URL).getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();

    // Assuming the first row is headers: 'username', 'password'
    const headers = data.shift();
    const emailIndex = headers.indexOf('username');
    const passwordIndex = headers.indexOf('password');

    if (emailIndex === -1 || passwordIndex === -1) {
        throw new Error('"username" or "password" column not found in the sheet.');
    }

    const user = data.find(row => row[emailIndex] === email);

    if (user && user[passwordIndex] === password) {
      response = {
        status: 'success',
        message: 'Login successful!'
      };
    } else {
      response = {
        status: 'error',
        message: 'Invalid username or password.'
      };
    }
  } catch (error) {
    response = {
      status: 'error',
      message: 'An error occurred: ' + error.message
    };
  }

  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}
