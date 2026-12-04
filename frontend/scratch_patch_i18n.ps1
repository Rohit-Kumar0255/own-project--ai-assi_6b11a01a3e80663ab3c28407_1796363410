
# Script: Patch all 14 HTML pages with i18n lang switcher + data-i18n attributes
# Run from: AnnaDataAi\frontend directory

$frontendDir = "c:\Users\ROHIT SAINI\OneDrive\Desktop\AnnaDataAi (2)\AnnaDataAi\frontend"

# ── The nav lang switcher HTML to inject after </ul> nav-menu close
$langSwitcherHtml = @'
      <div class="lang-switcher" id="lang-switcher-bar">
        <button class="ls-btn" id="ls-en" onclick="applyLanguage('en')" title="English">EN</button>
        <button class="ls-btn" id="ls-hi" onclick="applyLanguage('hi')" title="हिंदी">हिं</button>
        <button class="ls-btn" id="ls-hl" onclick="applyLanguage('hl')" title="Hinglish">HG</button>
      </div>
'@

# ── i18n script tag
$i18nScript = '  <script src="js/i18n.js"></script>'

# All 14 pages
$pages = @(
  "index.html",
  "dashboard.html",
  "upload.html",
  "diagnosis.html",
  "treatment.html",
  "disease-details.html",
  "chatbot.html",
  "history.html",
  "recovery.html",
  "login.html",
  "register.html",
  "expert-dashboard.html",
  "expert-review.html",
  "admin-dashboard.html"
)

foreach ($page in $pages) {
  $filePath = Join-Path $frontendDir $page
  if (-not (Test-Path $filePath)) {
    Write-Host "SKIP (not found): $page"
    continue
  }

  $content = Get-Content $filePath -Raw -Encoding UTF8

  # 1. Add lang switcher after </ul> (nav-menu close) if not already there
  if ($content -notmatch 'lang-switcher') {
    # Insert after the closing </ul> of nav-menu
    $content = $content -replace '(</ul>\s*\n)(\s*<div id="nav-auth)', "$1$langSwitcherHtml`$2"
  }

  # 2. Add i18n.js script before chatbot-widget.js (or before </body>)
  if ($content -notmatch 'i18n\.js') {
    $content = $content -replace '(<script src="js/chatbot-widget\.js"></script>)', "$i18nScript`n`$1"
    # Fallback: before </body>
    if ($content -notmatch 'i18n\.js') {
      $content = $content -replace '</body>', "$i18nScript`n</body>"
    }
  }

  # 3. Replace nav link text with data-i18n versions (HOME page style)
  $content = $content -replace '(<a href="index\.html" class="nav-link[^"]*">)[^<]*(</a>)', '$1<span data-i18n="nav_home">Home</span>$2'
  $content = $content -replace '(<a href="dashboard\.html" class="nav-link[^"]*">)[^<]*(</a>)', '$1<span data-i18n="nav_dashboard">Dashboard</span>$2'
  $content = $content -replace '(<a href="upload\.html" class="nav-link[^"]*">)[^<]*(</a>)', '$1<span data-i18n="nav_scan">Scan Crop</span>$2'
  $content = $content -replace '(<a href="treatment\.html" class="nav-link[^"]*">)[^<]*(</a>)', '$1<span data-i18n="nav_agri_hub">Agri Hub</span>$2'
  $content = $content -replace '(<a href="disease-details\.html" class="nav-link[^"]*">)[^<]*(</a>)', '$1<span data-i18n="nav_disease_atlas">Disease Atlas</span>$2'
  $content = $content -replace '(<a href="chatbot\.html" class="nav-link[^"]*">)[^<]*(</a>)', '$1<span data-i18n="nav_chatbot">Kisan Sahayak 🤖</span>$2'

  Set-Content $filePath $content -Encoding UTF8 -NoNewline
  Write-Host "PATCHED: $page"
}

Write-Host "`nAll pages patched successfully!"
