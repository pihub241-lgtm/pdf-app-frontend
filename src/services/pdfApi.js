const API_BASE =
  process.env.REACT_APP_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000`;

function parseFilename(contentDisposition, fallback) {
  if (!contentDisposition) return fallback;
  const match = contentDisposition.match(/filename="?([^";]+)"?/i);
  return match ? match[1] : fallback;
}

export async function processPdf({ endpoint, formData, fallbackFileName }) {
  let response;

  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error('Cannot reach backend server. Please ensure backend is running on port 5000.');
  }

  if (!response.ok) {
    const text = await response.text();
    let message = text || 'Processing failed';

    try {
      const parsed = JSON.parse(text);
      message = parsed.error || message;
    } catch {
      // ignore parse failure
    }

    throw new Error(message);
  }

  const blob = await response.blob();
  const filename = parseFilename(response.headers.get('content-disposition'), fallbackFileName);

  return { blob, filename };
}

export function downloadBlob(blob, fileName) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}
