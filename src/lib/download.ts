/** Saves `data` as a file through a temporary <a download>; everything stays in the browser. */
export function downloadBlob(data: Blob | string, filename: string, mime = "text/plain") {
  const blob = typeof data === "string" ? new Blob([data], { type: `${mime};charset=utf-8` }) : data;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
