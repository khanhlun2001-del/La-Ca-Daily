/**
 * Điểm vào của Web App La Cà Daily.
 * Mở link Web App -> Google gọi doGet() -> trả về trang index.html.
 */
function doGet(e) {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('La Cà Daily')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/** Chèn nội dung một file HTML khác (CSS, JS dùng chung) vào trang: <?!= include('styles') ?> */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
