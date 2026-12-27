/**
 * Georgiy Biology Tutor — bound Google Apps Script
 * Attach this project to the private Google Sheet via Extensions → Apps Script.
 * Never put tokens, student records, or guardian data in this public repository.
 */

const SHEET_HEADERS = {
  Students: ["student_id", "full_name", "grade", "subject", "learning_goal", "status", "created_at"],
  Guardians: ["guardian_id", "student_id", "full_name", "relationship", "contact", "telegram_username", "telegram_chat_id", "consent_status", "consent_at"],
  StudentTelegram: ["student_id", "telegram_username", "telegram_chat_id", "linked_at", "link_status"],
  Availability: ["slot_id", "start_at", "end_at", "status", "calendar_event_id", "updated_at"],
  Requests: ["request_id", "student_id", "submitted_by", "requested_slot_id", "preferred_times", "duplicate_to_student", "status", "teacher_note", "submitted_at", "decided_at"],
  Lessons: ["lesson_id", "student_id", "start_at", "end_at", "meeting_url", "status", "attendance", "package_id"],
  Payments: ["payment_id", "student_id", "package_id", "amount", "status", "paid_at", "note"],
  Packages: ["package_id", "student_id", "lessons_total", "lessons_used", "price", "status"],
  Homework: ["homework_id", "student_id", "title", "description", "resource_url", "assigned_at", "due_at", "status"],
  ClassroomLinks: ["student_id", "student_classroom_url", "guardian_email", "guardian_status", "parent_private_url", "updated_at"],
  MessageLog: ["message_id", "student_id", "recipient_type", "recipient_chat_ids", "message_type", "text", "status", "sent_at"]
};

/** Public health check. Does not expose spreadsheet contents or identifiers. */
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: "ok",
      service: "Georgiy Biology Tutor",
      message: "Backend is running"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Safe diagnostic for a spreadsheet-bound Apps Script project. */
function testConnection() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error(
      "No active spreadsheet. Open Apps Script from the target Google Sheet: Extensions > Apps Script."
    );
  }
  Logger.log("Connection successful. Spreadsheet title: " + spreadsheet.getName());
  return spreadsheet.getName();
}

/**
 * Creates the empty database tabs and header rows.
 * Run manually once from the bound Apps Script editor.
 * This does not add real student data or change sharing permissions.
 */
function setupDatabase() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error(
      "No active spreadsheet. Open Apps Script from the target Google Sheet: Extensions > Apps Script."
    );
  }

  Object.entries(SHEET_HEADERS).forEach(([sheetName, headers]) => {
    let sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) sheet = spreadsheet.insertSheet(sheetName);

    const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    const isBlank = current.every(value => value === "");
    if (isBlank) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    } else {
      const matches = headers.every((header, index) => current[index] === header);
      if (!matches) {
        throw new Error(
          'Sheet "' + sheetName + '" already contains data or different headers. No changes were made to that sheet.'
        );
      }
    }
  });

  Logger.log("Database structure is ready. No student records were created.");
}
