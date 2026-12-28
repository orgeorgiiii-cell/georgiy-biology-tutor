/**
 * UPGEN Biology — backend placeholder.
 *
 * The previous messenger-dependent prototype has been retired.
 * This file intentionally contains no application storage, public submission
 * endpoint, authentication, or admin functionality. Do not deploy it as a
 * production backend. The secure collaboration application service will be
 * implemented after the provider and adult administrator are confirmed.
 */

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: "placeholder",
      service: "UPGEN Biology",
      message: "Backend is not configured."
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
