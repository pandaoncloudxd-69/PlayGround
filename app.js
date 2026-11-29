(() => {
  "use strict";

  const STORAGE_KEY = "swipeclean.state.v1";
  const MB = 1024 * 1024;
  const GB = 1024 * MB;
  const DAY = 24 * 60 * 60 * 1000;
  const AUTO_DELETE_DAYS = 14;
  const MAX_PICKED_FILES = 300;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const CATEGORY_ART = {
    photos: "assets/photo-flower.svg",
    documents: "assets/pdf-cover.svg",
    media: "assets/video-reel.svg",
    other: "assets/file-archive.svg",
  };

  const APP_META = {
    photos: {
      default: { name: "Google Photos", short: "PH", color: "linear-gradient(145deg,#ffcc70,#ff6f61)", note: "Your default photo app" },
      alt: { name: "Gallery", short: "GA", color: "linear-gradient(145deg,#6fe3c5,#1b9b9b)", note: "Browse on device" },
      share: "Photos",
    },
    documents: {
      default: { name: "Drive PDF Viewer", short: "DR", color: "linear-gradient(145deg,#7d9bff,#3d56c9)", note: "Your default document app" },
      alt: { name: "Files by Google", short: "FL", color: "linear-gradient(145deg,#79d0ff,#1670b8)", note: "Open with Files" },
      share: "Docs",
    },
    media: {
      default: { name: "Photos & videos", short: "PV", color: "linear-gradient(145deg,#ff9a7a,#d74377)", note: "Your default media app" },
      alt: { name: "VLC", short: "VL", color: "linear-gradient(145deg,#ffb34f,#e0641a)", note: "Play in VLC" },
      share: "Media",
    },
    other: {
      default: { name: "Files by Google", short: "FL", color: "linear-gradient(145deg,#79d0ff,#1670b8)", note: "Your default file app" },
      alt: { name: "Archive viewer", short: "AR", color: "linear-gradient(145deg,#c79aff,#7a3ee8)", note: "Inspect this archive" },
      share: "File",
    },
  };

  const DEMO_FILES = [
    {
      id: "demo-golden-hour",
      name: "Golden_hour.jpg",
      ext: "JPG",
      category: "photos",
      typeLabel: "JPEG photo",
      sizeBytes: 4.8 * MB,
      sizeLabel: "4.8 MB",
      timestamp: new Date("2026-11-24T18:32:00").getTime(),
      dateLabel: "Nov 24, 2026 · 6:32 PM",
      folder: "DCIM / Camera",
      path: "/storage/emulated/0/DCIM/Camera/Golden_hour.jpg",
      storage: "Internal storage",
      mime: "image/jpeg",
      src: "assets/photo-sunset.svg",
      app: "Google Photos",
    },
    {
      id: "demo-screenshot",
      name: "Screenshot_20261121-1042.png",
      ext: "PNG",
      category: "photos",
      typeLabel: "PNG screenshot",
      sizeBytes: 1.2 * MB,
      sizeLabel: "1.2 MB",
      timestamp: new Date("2026-11-21T10:42:00").getTime(),
      dateLabel: "Nov 21, 2026 · 10:42 AM",
      folder: "Pictures / Screenshots",
      path: "/storage/emulated/0/Pictures/Screenshots/Screenshot_20261121-1042.png",
      storage: "Internal storage",
      mime: "image/png",
      src: "assets/screenshot-ui.svg",
      app: "Google Photos",
    },
    {
      id: "demo-product-brief",
      name: "Q4_Product_Brief.pdf",
      ext: "PDF",
      category: "documents",
      typeLabel: "PDF document",
      sizeBytes: 2.4 * MB,
      sizeLabel: "2.4 MB",
      timestamp: new Date("2026-11-18T09:14:00").getTime(),
      dateLabel: "Nov 18, 2026 · 9:14 AM",
      folder: "Documents / Work",
      path: "/storage/emulated/0/Documents/Work/Q4_Product_Brief.pdf",
      storage: "Internal storage",
      mime: "application/pdf",
      src: "assets/pdf-cover.svg",
      app: "Drive PDF Viewer",
    },
    {
      id: "demo-ocean-edit",
      name: "ocean_edit_final.mp4",
      ext: "MP4",
      category: "media",
      typeLabel: "MPEG-4 video",
      sizeBytes: 38.2 * MB,
      sizeLabel: "38.2 MB",
      timestamp: new Date("2026-11-12T19:05:00").getTime(),
      dateLabel: "Nov 12, 2026 · 7:05 PM",
      folder: "Movies / Edits",
      path: "/storage/emulated/0/Movies/Edits/ocean_edit_final.mp4",
      storage: "Internal storage",
      mime: "video/mp4",
      src: "assets/video-reel.svg",
      app: "Photos & videos",
    },
    {
      id: "demo-voice-memo",
      name: "Voice_memo_0142.m4a",
      ext: "M4A",
      category: "media",
      typeLabel: "M4A audio",
      sizeBytes: 8.6 * MB,
      sizeLabel: "8.6 MB",
      timestamp: new Date("2026-11-15T20:20:00").getTime(),
      dateLabel: "Nov 15, 2026 · 8:20 PM",
      folder: "Recordings",
      path: "/storage/emulated/0/Recordings/Voice_memo_0142.m4a",
      storage: "Internal storage",
      mime: "audio/mp4",
      src: "assets/audio-wave.svg",
      app: "Photos & videos",
    },
    {
      id: "demo-budget",
      name: "budget_2027.xlsx",
      ext: "XLSX",
      category: "documents",
      typeLabel: "Excel spreadsheet",
      sizeBytes: 842 * 1024,
      sizeLabel: "842 KB",
      timestamp: new Date("2026-11-09T16:48:00").getTime(),
      dateLabel: "Nov 9, 2026 · 4:48 PM",
      folder: "Documents / Finance",
      path: "/storage/emulated/0/Documents/Finance/budget_2027.xlsx",
      storage: "Internal storage",
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      src: "assets/sheet-grid.svg",
      app: "Files by Google",
    },
    {
      id: "demo-notes",
      name: "ideas_worth_keeping.txt",
      ext: "TXT",
      category: "documents",
      typeLabel: "Plain text",
      sizeBytes: 12 * 1024,
      sizeLabel: "12 KB",
      timestamp: new Date("2026-11-09T21:10:00").getTime(),
      dateLabel: "Nov 9, 2026 · 9:10 PM",
      folder: "Documents / Notes",
      path: "/storage/emulated/0/Documents/Notes/ideas_worth_keeping.txt",
      storage: "Internal storage",
      mime: "text/plain",
      src: "assets/doc-text.svg",
      app: "Files by Google",
    },
    {
      id: "demo-archive",
      name: "design_assets.zip",
      ext: "ZIP",
      category: "other",
      typeLabel: "ZIP archive",
      sizeBytes: 124 * MB,
      sizeLabel: "124 MB",
      timestamp: new Date("2026-10-28T11:06:00").getTime(),
      dateLabel: "Oct 28, 2026 · 11:06 AM",
      folder: "Downloads",
      path: "/storage/emulated/0/Downloads/design_assets.zip",
      storage: "Internal storage",
      mime: "application/zip",
      src: "assets/file-archive.svg",
      app: "Files by Google",
    },
  ];

  function seedTrash() {
    const now = Date.now();
    return [
      {
        id: "trash-old-receipt",
        deletedAt: now - 3 * DAY,
        file: {
          id: "seed-old-receipt",
          name: "old_receipt.pdf",
          ext: "PDF",
          category: "documents",
          typeLabel: "PDF document",
          sizeBytes: 2.1 * MB,
          sizeLabel: "2.1 MB",
          timestamp: new Date("2026-10-03T14:20:00").getTime(),
          dateLabel: "Oct 3, 2026 · 2:20 PM",
          folder: "Downloads / Receipts",
          path: "/storage/emulated/0/Downloads/Receipts/old_receipt.pdf",
          storage: "Internal storage",
          mime: "application/pdf",
          src: "assets/pdf-cover.svg",
          app: "Drive PDF Viewer",
        },
      },
      {
        id: "trash-img-8821",
        deletedAt: now - 9 * DAY,
        file: {
          id: "seed-img-8821",
          name: "IMG_8821.jpg",
          ext: "JPG",
          category: "photos",
          typeLabel: "JPEG photo",
          sizeBytes: 3.4 * MB,
          sizeLabel: "3.4 MB",
          timestamp: new Date("2026-09-18T17:44:00").getTime(),
          dateLabel: "Sep 18, 2026 · 5:44 PM",
          folder: "DCIM / Camera",
          path: "/storage/emulated/0/DCIM/Camera/IMG_8821.jpg",
          storage: "Internal storage",
          mime: "image/jpeg",
          src: "assets/photo-flower.svg",
          app: "Google Photos",
        },
      },
    ];
  }

  const saved = loadSaved();
  const state = {
    theme: saved.theme === "light" ? "light" : "dark",
    autoDelete: Boolean(saved.autoDelete),
    files: DEMO_FILES.slice(),
    reviewed: new Set(Array.isArray(saved.demoReviewed) ? saved.demoReviewed : []),
    trash: Array.isArray(saved.demoTrash) ? saved.demoTrash : seedTrash(),
    demoReviewed: Array.isArray(saved.demoReviewed) ? saved.demoReviewed.slice() : [],
    demoTrash: Array.isArray(saved.demoTrash) ? saved.demoTrash.slice() : seedTrash(),
    isDemo: true,
    folderName: "Demo library",
    folderPath: "Sample files · stored on device",
    filter: "all",
    deciding: false,
  };

  const els = {
    app: $("#app"),
    deck: $("#deck"),
    filters: $("#filters"),
    leftCount: $("#leftCount"),
    sizeLeft: $("#sizeLeft"),
    progressFill: $("#progressFill"),
    trashBadge: $("#trashBadge"),
    libraryName: $("#libraryName"),
    libraryAction: $("#libraryAction"),
    libraryChip: $("#libraryChip"),
    trashButton: $("#trashButton"),
    settingsButton: $("#settingsButton"),
    keepButton: $("#keepButton"),
    deleteButton: $("#deleteButton"),
    moreButton: $("#moreButton"),
    detailsButton: $("#detailsButton"),
    detailsPop: $("#detailsPop"),
    cardMenu: $("#cardMenu"),
    scrim: $("#scrim"),
    toast: $("#toast"),
    toastText: $("#toastText"),
    toastAction: $("#toastAction"),
    trashScreen: $("#trashScreen"),
    settingsScreen: $("#settingsScreen"),
    trashList: $("#trashList"),
    trashSubtitle: $("#trashSubtitle"),
    autoDeleteCaption: $("#autoDeleteCaption"),
    trashTip: $("#trashTip"),
    permissionSheet: $("#permissionSheet"),
    openWithSheet: $("#openWithSheet"),
    privacyModal: $("#privacyModal"),
    confirmModal: $("#confirmModal"),
    loadingOverlay: $("#loadingOverlay"),
    folderInput: $("#folderInput"),
    settingsAutoToggle: $("#settingsAutoToggle"),
    trashAutoToggle: $("#trashAutoToggle"),
    themeColor: $("#themeColor"),
  };

  let toastTimer = null;
  let toastUndo = null;
  let scrimAction = null;
  let confirmAction = null;
  let openWithFile = null;
  let drag = null;

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function persist() {
    try {
      if (state.isDemo) {
        state.demoReviewed = Array.from(state.reviewed);
        state.demoTrash = state.trash;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        autoDelete: state.autoDelete,
        demoReviewed: state.demoReviewed,
        demoTrash: state.demoTrash,
      }));
    } catch {
      /* private mode / storage full */
    }
  }

  function escapeHTML(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n >= GB) return `${(n / GB).toFixed(n >= 10 * GB ? 0 : 1)} GB`;
    if (n >= MB) return `${(n / MB).toFixed(n >= 10 * MB ? 0 : 1)} MB`;
    if (n >= 1024) return `${Math.round(n / 1024)} KB`;
    return `${n} B`;
  }

  function formatDate(ts) {
    if (!ts) return "Unknown date";
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(ts));
  }

  function formatTime(ts) {
    if (!ts) return "";
    return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(ts));
  }

  function relativeDays(ts) {
    const days = Math.floor((Date.now() - ts) / DAY);
    if (days <= 0) return "today";
    if (days === 1) return "1 day ago";
    return `${days} days ago`;
  }

  function categoryFor(name, mime = "") {
    const ext = String(name).split(".").pop().toLowerCase();
    if (mime.startsWith("image/") || ["jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "bmp", "svg", "avif"].includes(ext)) return "photos";
    if (mime.startsWith("video/") || mime.startsWith("audio/") || ["mp4", "mov", "mkv", "webm", "avi", "m4v", "mp3", "m4a", "wav", "ogg", "flac", "aac", "opus"].includes(ext)) return "media";
    if (["pdf", "doc", "docx", "txt", "md", "rtf", "xls", "xlsx", "csv", "ppt", "pptx", "odt", "pages", "epub"].includes(ext) || mime.includes("pdf") || mime.includes("text") || mime.includes("document") || mime.includes("sheet") || mime.includes("presentation")) return "documents";
    return "other";
  }

  function typeLabelFor(name, mime = "") {
    const ext = String(name).split(".").pop().toUpperCase();
    const category = categoryFor(name, mime);
    const names = {
      JPG: "JPEG photo", JPEG: "JPEG photo", PNG: "PNG image", WEBP: "WebP image", HEIC: "HEIC photo", GIF: "GIF image", SVG: "SVG image",
      PDF: "PDF document", DOC: "Word document", DOCX: "Word document", TXT: "Plain text", MD: "Markdown file", RTF: "Rich text",
      XLS: "Excel spreadsheet", XLSX: "Excel spreadsheet", CSV: "CSV spreadsheet", PPT: "PowerPoint", PPTX: "PowerPoint",
      MP4: "MPEG-4 video", MOV: "QuickTime video", MKV: "Matroska video", WEBM: "WebM video",
      MP3: "MP3 audio", M4A: "M4A audio", WAV: "WAV audio", OGG: "Ogg audio", FLAC: "FLAC audio",
      ZIP: "ZIP archive", RAR: "RAR archive", "7Z": "7-Zip archive", APK: "Android app",
    };
    return names[ext] || `${category === "other" ? ext || "File" : ext} file`;
  }

  function iconFor(file) {
    if (!file) return "#i-doc";
    if (file.category === "photos") return "#i-photo";
    if (file.category === "media") return file.mime?.startsWith("audio") || ["mp3", "m4a", "wav", "ogg", "flac", "aac"].includes(String(file.ext).toLowerCase()) ? "#i-audio" : "#i-video";
    if (file.category === "documents") return "#i-doc";
    return "#i-zip";
  }

  function appMetaFor(file) {
    return APP_META[file.category] || APP_META.other;
  }

  function allQueue() {
    return state.files.filter((file) => !state.reviewed.has(file.id));
  }

  function filteredQueue() {
    const queue = allQueue();
    return state.filter === "all" ? queue : queue.filter((file) => file.category === state.filter);
  }

  function currentFile() {
    return filteredQueue()[0] || null;
  }

  function totalBytes(files) {
    return files.reduce((sum, file) => sum + (Number(file.sizeBytes) || 0), 0);
  }

  function applyTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = state.theme;
    els.themeColor.setAttribute("content", state.theme === "light" ? "#faf7ff" : "#0b0912");
    $$("#themeSegment button").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.themeChoice === state.theme);
    });
  }

  function renderHeader() {
    const queue = allQueue();
    const bytes = totalBytes(queue);
    const total = state.files.length || 1;
    const progress = Math.min(100, Math.round((state.reviewed.size / total) * 100));
    els.leftCount.textContent = String(queue.length);
    els.sizeLeft.textContent = formatBytes(bytes);
    els.progressFill.style.width = `${progress}%`;
    els.trashBadge.textContent = String(state.trash.length);
    els.trashBadge.classList.toggle("is-zero", state.trash.length === 0);
    els.libraryName.textContent = state.isDemo ? "Demo library" : state.folderName;
    els.libraryAction.textContent = state.isDemo ? "connect" : "SAF access";
    $("#settingsFolderName").textContent = state.isDemo ? "Demo library" : state.folderName;
    $("#settingsFolderPath").textContent = state.isDemo ? "Sample files · tap to choose a real folder" : state.folderPath;
    $("#permissionFolder").textContent = state.isDemo ? "Demo library" : state.folderName;
    $("#permissionPath").textContent = state.isDemo ? "Sample files only" : state.folderPath;
    updateFilterCounts(queue);
  }

  function updateFilterCounts(queue = allQueue()) {
    const counts = {
      all: queue.length,
      photos: queue.filter((file) => file.category === "photos").length,
      documents: queue.filter((file) => file.category === "documents").length,
      media: queue.filter((file) => file.category === "media").length,
      other: queue.filter((file) => file.category === "other").length,
    };
    $$("[data-count]", els.filters).forEach((node) => {
      node.textContent = String(counts[node.dataset.count] || 0);
    });
    $$(".filter", els.filters).forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === state.filter);
    });
  }

  function renderDeck() {
    els.deck.innerHTML = "";
    const queue = filteredQueue();
    const all = allQueue();

    if (!all.length) {
      renderComplete();
      return;
    }

    if (!queue.length) {
      renderFilterEmpty();
      return;
    }

    const visible = queue.slice(0, 3);
    for (let index = visible.length - 1; index >= 1; index -= 1) {
      const behind = document.createElement("article");
      behind.className = `swipe-card behind behind-${index}`;
      behind.innerHTML = `
        <div class="card-media"><img src="${escapeHTML(visible[index].src)}" alt=""></div>
        <div class="card-shade"></div>
      `;
      els.deck.appendChild(behind);
    }

    const file = visible[0];
    const card = document.createElement("article");
    card.className = "swipe-card";
    card.dataset.id = file.id;
    card.innerHTML = `
      <div class="card-media"><img src="${escapeHTML(file.src)}" alt="${escapeHTML(file.name)} preview" draggable="false"></div>
      <div class="card-shade"></div>
      <div class="card-top">
        <span class="type-chip"><span class="type-dot"></span>${escapeHTML(file.ext)} · ${file.category === "photos" ? "Photo" : file.category === "media" ? "Media" : file.category === "documents" ? "Doc" : "File"}</span>
        <span class="count-chip">${queue.length} left</span>
      </div>
      <div class="card-bottom">
        <h3 class="file-title">${escapeHTML(file.name)}</h3>
        <p class="file-meta"><span>${escapeHTML(file.sizeLabel)}</span><span class="meta-sep">·</span><span>${escapeHTML(file.dateLabel.split(" · ")[0])}</span></p>
        <p class="file-location"><svg><use href="#i-folder"></use></svg><span>${escapeHTML(file.folder)}</span></p>
        <span class="tap-hint">Tap to open <svg><use href="#i-external"></use></svg></span>
      </div>
      <span class="stamp keep">KEEP</span>
      <span class="stamp delete">TRASH</span>
    `;
    els.deck.appendChild(card);
    attachCardGestures(card);
  }

  function renderComplete() {
    const totalReviewed = state.files.length;
    const trashBytes = totalBytes(state.trash.map((item) => item.file));
    els.deck.innerHTML = `
      <div class="deck-empty">
        <div class="empty-orbit"><svg><use href="#i-check"></use></svg></div>
        <p class="empty-kicker">Inbox zero, but for files</p>
        <h3>You're all caught up.</h3>
        <p>${totalReviewed} file${totalReviewed === 1 ? "" : "s"} reviewed. ${state.trash.length} in trash${trashBytes ? ` · ${formatBytes(trashBytes)} recoverable` : ""}.</p>
        <div class="empty-actions">
          <button type="button" data-empty-action="trash">Open trash</button>
          <button type="button" class="primary" data-empty-action="reset">Start fresh</button>
        </div>
      </div>
    `;
    els.deck.querySelector('[data-empty-action="trash"]')?.addEventListener("click", openTrash);
    els.deck.querySelector('[data-empty-action="reset"]')?.addEventListener("click", () => askResetDemo());
  }

  function renderFilterEmpty() {
    const label = state.filter === "photos" ? "photos" : state.filter === "documents" ? "documents" : state.filter === "media" ? "media" : "files";
    els.deck.innerHTML = `
      <div class="deck-empty">
        <div class="empty-orbit"><svg><use href="#i-sparkle"></use></svg></div>
        <p class="empty-kicker">Nothing here</p>
        <h3>No more ${label}.</h3>
        <p>You cleared this category. Try another filter or take a look at the trash.</p>
        <div class="empty-actions">
          <button type="button" data-empty-action="all">Show all</button>
          <button type="button" class="primary" data-empty-action="trash">Open trash</button>
        </div>
      </div>
    `;
    els.deck.querySelector('[data-empty-action="all"]')?.addEventListener("click", () => setFilter("all"));
    els.deck.querySelector('[data-empty-action="trash"]')?.addEventListener("click", openTrash);
  }

  function attachCardGestures(card) {
    card.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      if (state.deciding) return;
      drag = {
        card,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        startTime: performance.now(),
        moved: false,
        pointerId: event.pointerId,
      };
      card.setPointerCapture?.(event.pointerId);
    });

    card.addEventListener("pointermove", (event) => {
      if (!drag || drag.card !== card || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      if (Math.abs(dx) > 7 || Math.abs(dy) > 7) drag.moved = true;
      if (!drag.moved) return;
      card.classList.add("is-dragging");
      card.style.transform = `translate3d(${dx}px, ${dy * 0.12}px, 0) rotate(${dx / 22}deg)`;
      card.classList.toggle("drag-right", dx > 18);
      card.classList.toggle("drag-left", dx < -18);
    });

    const finish = (event) => {
      if (!drag || drag.card !== card) return;
      const dx = event.clientX - drag.startX;
      const elapsed = performance.now() - drag.startTime;
      const moved = drag.moved;
      const pointerId = drag.pointerId;
      drag = null;
      card.releasePointerCapture?.(pointerId);
      card.classList.remove("is-dragging", "drag-right", "drag-left");
      if (moved && Math.abs(dx) > 84) {
        decide(dx > 0 ? "keep" : "delete", card);
        return;
      }
      card.classList.add("is-springing");
      card.style.transform = "";
      setTimeout(() => card.classList.remove("is-springing"), 340);
      if (!moved && elapsed < 600) {
        const file = state.files.find((item) => item.id === card.dataset.id);
        if (file) openFile(file);
      }
    };

    card.addEventListener("pointerup", finish);
    card.addEventListener("pointercancel", (event) => {
      if (!drag) return;
      const pointerId = drag.pointerId;
      drag = null;
      card.releasePointerCapture?.(pointerId);
      card.classList.remove("is-dragging", "drag-right", "drag-left");
      card.classList.add("is-springing");
      card.style.transform = "";
      setTimeout(() => card.classList.remove("is-springing"), 340);
    });
  }

  function decide(action, card = null) {
    if (state.deciding) return;
    const file = currentFile();
    if (!file) return;
    state.deciding = true;
    const target = card || els.deck.querySelector(`.swipe-card[data-id="${cssEscape(file.id)}"]`);
    if (target) {
      target.classList.remove("drag-right", "drag-left");
      target.classList.add(action === "keep" ? "leaving-right" : "leaving-left");
    }
    vibrate(action === "keep" ? 12 : [10, 30, 12]);
    const deletedItem = action === "delete"
      ? { id: `trash-${file.id}-${Date.now()}`, file, deletedAt: Date.now() }
      : null;

    setTimeout(() => {
      state.reviewed.add(file.id);
      if (deletedItem) state.trash.unshift(deletedItem);
      state.deciding = false;
      persist();
      renderHeader();
      renderDeck();
      if (action === "keep") {
        showToast(`Kept ${file.name}`, "Undo", () => {
          state.reviewed.delete(file.id);
          persist();
          renderHeader();
          renderDeck();
          showToast("Decision undone");
        });
      } else {
        showToast(`Moved to Trash · ${file.sizeLabel}`, "Undo", () => {
          state.reviewed.delete(file.id);
          state.trash = state.trash.filter((item) => item.id !== deletedItem.id);
          persist();
          renderHeader();
          renderDeck();
          showToast("Moved back out of Trash");
        });
      }
    }, target ? 300 : 30);
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(value);
    return String(value).replace(/["\\]/g, "\\$&");
  }

  function setFilter(filter) {
    state.filter = filter;
    renderHeader();
    renderDeck();
  }

  function openDetails(file = null) {
    const target = file || currentFile();
    if (!target) return;
    closePopovers();
    const meta = appMetaFor(target);
    els.detailsPop.dataset.fileId = target.id;
    $("#detailName").textContent = target.name;
    $("#detailType").textContent = target.typeLabel || `${target.ext} file`;
    $("#detailIcon").innerHTML = `<svg><use href="${iconFor(target)}"></use></svg>`;
    $("#detailGrid").innerHTML = `
      <div class="detail-row"><dt>Size</dt><dd>${escapeHTML(target.sizeLabel || formatBytes(target.sizeBytes))}</dd></div>
      <div class="detail-row"><dt>Modified</dt><dd>${escapeHTML(target.dateLabel)}</dd></div>
      <div class="detail-row"><dt>Storage</dt><dd>${escapeHTML(target.storage || "Internal storage")}</dd></div>
      <div class="detail-row"><dt>Folder</dt><dd>${escapeHTML(target.folder)}</dd></div>
      <div class="detail-row wide"><dt>Exact path</dt><dd>${escapeHTML(target.path)}</dd></div>
      <div class="detail-row"><dt>Open with</dt><dd>${escapeHTML(meta.default.name)}</dd></div>
    `;
    els.detailsPop.style.bottom = "";
    els.detailsPop.hidden = false;
    requestAnimationFrame(() => {
      const appRect = els.app.getBoundingClientRect();
      const triggerRect = els.detailsButton.getBoundingClientRect();
      const bottom = Math.max(82, appRect.bottom - triggerRect.top + 9);
      els.detailsPop.style.bottom = `${bottom}px`;
      els.detailsPop.classList.add("is-open");
    });
    showScrim(closeDetails);
  }

  function closeDetails() {
    conceal(els.detailsPop);
    if (!els.cardMenu.classList.contains("is-open")) hideScrim();
  }

  function openCardMenu() {
    const file = currentFile();
    if (!file) return;
    closeDetails();
    $("#menuFileName").textContent = file.name;
    els.cardMenu.dataset.fileId = file.id;
    els.cardMenu.hidden = false;
    requestAnimationFrame(() => {
      const appRect = els.app.getBoundingClientRect();
      const buttonRect = els.moreButton.getBoundingClientRect();
      const bottom = Math.max(78, appRect.bottom - buttonRect.top + 8);
      els.cardMenu.style.bottom = `${bottom}px`;
      els.cardMenu.classList.add("is-open");
    });
    showScrim(closeCardMenu);
  }

  function closeCardMenu() {
    conceal(els.cardMenu);
    if (!els.detailsPop.classList.contains("is-open")) hideScrim();
  }

  function closePopovers() {
    conceal(els.detailsPop);
    conceal(els.cardMenu);
  }

  function openWith(file = null) {
    const target = file || currentFile();
    if (!target) return;
    closePopovers();
    openWithFile = target;
    const meta = appMetaFor(target);
    $("#openWithTitle").textContent = "Open with";
    $("#openWithSubtitle").textContent = target.name;
    $("#openWithIcon").innerHTML = `<svg><use href="${iconFor(target)}"></use></svg>`;
    const options = [meta.default, meta.alt];
    $("#appOptions").innerHTML = options.map((app, index) => `
      <button class="app-option" type="button" data-app-index="${index}">
        <span class="app-option-icon" style="background:${app.color}">${escapeHTML(app.short)}</span>
        <span class="app-option-copy"><strong>${escapeHTML(app.name)}</strong><small>${escapeHTML(app.note)}</small></span>
        ${index === 0 ? '<span class="default-tag">Default</span>' : ""}
      </button>
    `).join("");
    $$("[data-app-index]", $("#appOptions")).forEach((button) => {
      button.addEventListener("click", () => {
        const app = options[Number(button.dataset.appIndex)] || options[0];
        hideSheet(els.openWithSheet);
        showToast(`Opening with ${app.name}…`);
        setTimeout(() => openFile(openWithFile), 180);
      });
    });
    showSheet(els.openWithSheet);
  }

  function openFile(file) {
    if (!file) return;
    const url = file.openUrl || file.src;
    if (!url) {
      showToast("This file can't be opened in the preview.");
      return;
    }
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      showToast("Pop-up blocked. Try the More menu → Download.");
      return;
    }
    showToast(`Opening ${file.name} in ${file.app || "default app"}…`);
    vibrate(8);
  }

  async function shareFile(file = null) {
    const target = file || openWithFile || currentFile();
    if (!target) return;
    const url = target.openUrl || target.src;
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const shareFileObject = new File([blob], target.name, { type: target.mime || blob.type || "application/octet-stream" });
      if (navigator.canShare && navigator.canShare({ files: [shareFileObject] })) {
        await navigator.share({ files: [shareFileObject], title: target.name });
        showToast("Shared with another app");
        return;
      }
    } catch {
      /* fall through to preview */
    }
    showToast("Share sheet unavailable — opening the file instead.");
    openFile(target);
  }

  function downloadFile(file = null) {
    const target = file || openWithFile || currentFile();
    if (!target) return;
    const url = target.openUrl || target.src;
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.download = target.name;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast(`Downloading ${target.name}`);
  }

  function copyPath(file = null) {
    const target = file || currentFile();
    if (!target) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(target.path).then(() => showToast("Folder path copied")).catch(() => showToast(target.path));
    } else {
      showToast(target.path);
    }
  }

  function openTrash() {
    closeTransient();
    renderTrash();
    openScreen(els.trashScreen);
  }

  function renderTrash() {
    const count = state.trash.length;
    const bytes = totalBytes(state.trash.map((item) => item.file));
    els.trashSubtitle.textContent = `${count} item${count === 1 ? "" : "s"}${count ? ` · ${formatBytes(bytes)}` : ""}`;
    $("#emptyTrashButton").disabled = count === 0;
    $("#emptyTrashButton").style.opacity = count === 0 ? ".35" : "1";
    updateSwitches();
    if (!count) {
      els.trashList.innerHTML = `
        <div class="trash-empty">
          <div class="empty-orbit"><svg><use href="#i-trash"></use></svg></div>
          <strong>Trash is empty</strong>
          <p>Deleted files will wait here for 14 days when auto-delete is on. Nothing is gone forever until you say so.</p>
        </div>
      `;
      return;
    }
    els.trashList.innerHTML = state.trash.map((item) => {
      const file = item.file;
      const daysLeft = Math.ceil((item.deletedAt + AUTO_DELETE_DAYS * DAY - Date.now()) / DAY);
      const expiry = state.autoDelete
        ? `<span class="trash-expiry"><svg style="width:8px;height:8px"><use href="#i-clock"></use></svg>Deletes in ${Math.max(1, daysLeft)} day${Math.max(1, daysLeft) === 1 ? "" : "s"}</span>`
        : `<span class="trash-expiry off">Stays until removed</span>`;
      return `
        <div class="trash-item" data-trash-id="${escapeHTML(item.id)}">
          <div class="trash-thumb"><img src="${escapeHTML(file.src)}" alt=""></div>
          <div class="trash-info">
            <strong>${escapeHTML(file.name)}</strong>
            <span class="trash-meta">${escapeHTML(file.sizeLabel)} · Deleted ${relativeDays(item.deletedAt)}</span>
            ${expiry}
          </div>
          <div class="trash-actions">
            <button type="button" data-trash-action="restore" aria-label="Restore ${escapeHTML(file.name)}"><svg><use href="#i-restore"></use></svg></button>
            <button class="perma" type="button" data-trash-action="delete" aria-label="Delete ${escapeHTML(file.name)} forever"><svg><use href="#i-close"></use></svg></button>
          </div>
        </div>
      `;
    }).join("");
    $$("[data-trash-action]", els.trashList).forEach((button) => {
      const id = button.closest("[data-trash-id]").dataset.trashId;
      button.addEventListener("click", () => {
        if (button.dataset.trashAction === "restore") restoreTrashItem(id);
        else askDeleteForever(id);
      });
    });
  }

  function restoreTrashItem(id) {
    const item = state.trash.find((entry) => entry.id === id);
    if (!item) return;
    state.trash = state.trash.filter((entry) => entry.id !== id);
    state.reviewed.delete(item.file.id);
    if (!state.files.some((file) => file.id === item.file.id)) {
      state.files.unshift(item.file);
    }
    persist();
    renderHeader();
    renderTrash();
    renderDeck();
    showToast(`Restored ${item.file.name}`);
    vibrate(10);
  }

  function askDeleteForever(id) {
    const item = state.trash.find((entry) => entry.id === id);
    if (!item) return;
    askConfirm({
      title: "Delete forever?",
      text: `${item.file.name} will be permanently removed from this device. This cannot be undone.`,
      okLabel: "Delete forever",
      icon: "#i-trash",
      onOk: () => {
        state.trash = state.trash.filter((entry) => entry.id !== id);
        persist();
        renderHeader();
        renderTrash();
        showToast(`Permanently deleted ${item.file.name}`);
        vibrate([10, 40, 10]);
      },
    });
  }

  function askEmptyTrash() {
    if (!state.trash.length) return;
    askConfirm({
      title: "Empty trash?",
      text: `Permanently remove all ${state.trash.length} item${state.trash.length === 1 ? "" : "s"}? This cannot be undone.`,
      okLabel: "Empty trash",
      icon: "#i-trash",
      onOk: () => {
        const count = state.trash.length;
        state.trash = [];
        persist();
        renderHeader();
        renderTrash();
        showToast(`Emptied ${count} item${count === 1 ? "" : "s"} from Trash`);
      },
    });
  }

  function setAutoDelete(value, announce = true) {
    state.autoDelete = Boolean(value);
    if (state.autoDelete) {
      const cutoff = Date.now() - AUTO_DELETE_DAYS * DAY;
      const expired = state.trash.filter((item) => item.deletedAt < cutoff);
      if (expired.length) {
        state.trash = state.trash.filter((item) => item.deletedAt >= cutoff);
        if (announce) showToast(`Auto-delete on · removed ${expired.length} expired item${expired.length === 1 ? "" : "s"}`);
      } else if (announce) {
        showToast("Auto-delete on · 14-day timer started");
      }
    } else if (announce) {
      showToast("Auto-delete off · trash stays put");
    }
    updateSwitches();
    renderHeader();
    if (!els.trashScreen.hidden) renderTrash();
    persist();
  }

  function updateSwitches() {
    [els.settingsAutoToggle, els.trashAutoToggle].forEach((button) => {
      if (!button) return;
      button.setAttribute("aria-checked", String(state.autoDelete));
    });
    els.autoDeleteCaption.textContent = state.autoDelete
      ? "On · new trash is removed after 14 days"
      : "Off · items stay until you remove them";
  }

  function openSettings() {
    closeTransient();
    updateSwitches();
    applyTheme(state.theme);
    openScreen(els.settingsScreen);
  }

  function openPrivacy() {
    els.privacyModal.hidden = false;
    requestAnimationFrame(() => els.privacyModal.classList.add("is-open"));
  }

  function closePrivacy() {
    conceal(els.privacyModal);
  }

  function openPermissionSheet() {
    closeTransient();
    $("#permissionFolder").textContent = state.isDemo ? "Demo library" : state.folderName;
    $("#permissionPath").textContent = state.isDemo ? "Sample files only" : state.folderPath;
    showSheet(els.permissionSheet);
  }

  function showSheet(sheet) {
    closePopovers();
    sheet.hidden = false;
    requestAnimationFrame(() => sheet.classList.add("is-open"));
    showScrim(() => hideSheet(sheet));
  }

  function hideSheet(sheet) {
    conceal(sheet);
    hideScrim();
  }

  function openScreen(screen) {
    closePopovers();
    hideScrim();
    screen.hidden = false;
    requestAnimationFrame(() => screen.classList.add("is-open"));
    screen.querySelector(".screen-body")?.scrollTo({ top: 0 });
  }

  function closeScreen(screen) {
    conceal(screen);
  }

  function showScrim(action) {
    scrimAction = action || null;
    els.scrim.hidden = false;
    requestAnimationFrame(() => els.scrim.classList.add("is-open"));
  }

  function hideScrim() {
    scrimAction = null;
    conceal(els.scrim);
  }

  function reveal(el) {
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("is-open"));
  }

  function conceal(el) {
    el.classList.remove("is-open");
    setTimeout(() => {
      if (!el.classList.contains("is-open")) el.hidden = true;
    }, 330);
  }

  function closeTransient() {
    closePopovers();
    if (!els.permissionSheet.hidden) hideSheet(els.permissionSheet);
    if (!els.openWithSheet.hidden) hideSheet(els.openWithSheet);
    hideScrim();
  }

  function showToast(text, actionLabel = "", action = null) {
    clearTimeout(toastTimer);
    toastUndo = action;
    els.toastText.textContent = text;
    if (actionLabel && action) {
      els.toastAction.hidden = false;
      els.toastAction.textContent = actionLabel;
    } else {
      els.toastAction.hidden = true;
    }
    els.toast.hidden = false;
    requestAnimationFrame(() => els.toast.classList.add("is-open"));
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-open");
      setTimeout(() => {
        if (!els.toast.classList.contains("is-open")) els.toast.hidden = true;
      }, 320);
    }, 3800);
  }

  function askConfirm({ title, text, okLabel = "Delete", icon = "#i-trash", onOk }) {
    $("#confirmTitle").textContent = title;
    $("#confirmText").textContent = text;
    $("#confirmOk").textContent = okLabel;
    $("#confirmIcon").innerHTML = `<svg><use href="${icon}"></use></svg>`;
    confirmAction = onOk;
    els.confirmModal.hidden = false;
    requestAnimationFrame(() => els.confirmModal.classList.add("is-open"));
  }

  function closeConfirm() {
    conceal(els.confirmModal);
    confirmAction = null;
  }

  function askResetDemo() {
    askConfirm({
      title: "Reset demo library?",
      text: "This restores the eight sample files and clears your review progress. Your theme and auto-delete setting stay as they are.",
      okLabel: "Reset demo",
      icon: "#i-refresh",
      onOk: () => {
        resetDemo();
        closeScreen(els.settingsScreen);
        showToast("Demo library restored");
      },
    });
  }

  function resetDemo() {
    state.files = DEMO_FILES.slice();
    state.reviewed.clear();
    state.trash = seedTrash();
    state.demoReviewed = [];
    state.demoTrash = state.trash;
    state.isDemo = true;
    state.folderName = "Demo library";
    state.folderPath = "Sample files · stored on device";
    state.filter = "all";
    persist();
    renderHeader();
    renderDeck();
    updateSwitches();
    if (!els.trashScreen.hidden) renderTrash();
  }

  function showLoading(title = "Scanning folder…", text = "Reading your files on-device") {
    $("#loadingTitle").textContent = title;
    $("#loadingText").textContent = text;
    els.loadingOverlay.hidden = false;
    requestAnimationFrame(() => els.loadingOverlay.classList.add("is-open"));
  }

  function hideLoading() {
    conceal(els.loadingOverlay);
  }

  function vibrate(pattern) {
    try {
      navigator.vibrate?.(pattern);
    } catch {
      /* ignore */
    }
  }

  async function chooseFolder() {
    closeTransient();
    if (typeof window.showDirectoryPicker === "function") {
      try {
        const handle = await window.showDirectoryPicker({ mode: "read" });
        showLoading("Scanning folder…", `Reading ${handle.name} on-device`);
        await new Promise((resolve) => setTimeout(resolve, 80));
        const entries = [];
        await scanDirectory(handle, "", entries);
        finishImport(entries, handle.name);
      } catch (error) {
        hideLoading();
        if (error?.name === "AbortError") return;
        if (error?.name === "SecurityError" || error?.name === "NotAllowedError") {
          els.folderInput.click();
          return;
        }
        showToast("Couldn't read that folder. Try another one.");
      }
      return;
    }
    els.folderInput.click();
  }

  async function scanDirectory(handle, prefix, out) {
    for await (const entry of handle.values()) {
      if (out.length >= MAX_PICKED_FILES) return;
      if (entry.name.startsWith(".")) continue;
      if (entry.kind === "file") {
        try {
          const file = await entry.getFile();
          out.push({ file, relativePath: `${prefix}${entry.name}` });
        } catch {
          /* skip unreadable files */
        }
      } else if (entry.kind === "directory") {
        if (["Android/data", "node_modules", ".thumbnails", "LOST.DIR"].some((skip) => entry.name === skip)) continue;
        await scanDirectory(entry, `${prefix}${entry.name}/`, out);
      }
    }
  }

  function finishImport(rawEntries, folderName) {
    if (!rawEntries.length) {
      hideLoading();
      showToast("No readable files found in that folder.");
      return;
    }
    const entries = rawEntries.slice(0, MAX_PICKED_FILES).map(({ file, relativePath }) => createFileEntry(file, relativePath, folderName));
    state.files = entries;
    state.reviewed.clear();
    state.trash = [];
    state.isDemo = false;
    state.folderName = folderName || "Selected folder";
    state.folderPath = `/storage/emulated/0/${state.folderName}`;
    state.filter = "all";
    hideLoading();
    closeTransient();
    closeScreen(els.settingsScreen);
    renderHeader();
    renderDeck();
    updateSwitches();
    persist();
    showToast(`Connected ${state.folderName} · ${entries.length} file${entries.length === 1 ? "" : "s"} ready`);
    vibrate(12);
  }

  function createFileEntry(file, relativePath, folderName) {
    const cleanRelative = relativePath || file.name;
    const parts = cleanRelative.split("/").filter(Boolean);
    const name = parts[parts.length - 1] || file.name;
    const dirs = parts.slice(0, -1);
    const category = categoryFor(name, file.type || "");
    const ext = (name.split(".").pop() || "FILE").toUpperCase();
    const objectUrl = URL.createObjectURL(file);
    const timestamp = file.lastModified || Date.now();
    const folder = dirs.length ? `${folderName} / ${dirs.join(" / ")}` : folderName;
    return {
      id: `picked-${timestamp}-${Math.random().toString(36).slice(2, 9)}`,
      name,
      ext,
      category,
      typeLabel: typeLabelFor(name, file.type || ""),
      sizeBytes: file.size,
      sizeLabel: formatBytes(file.size),
      timestamp,
      dateLabel: `${formatDate(timestamp)} · ${formatTime(timestamp)}`,
      folder,
      path: `/storage/emulated/0/${folderName}/${cleanRelative}`,
      storage: "Internal storage",
      mime: file.type || "application/octet-stream",
      src: category === "photos" ? objectUrl : CATEGORY_ART[category],
      openUrl: objectUrl,
      app: appMetaFor({ category }).default.name,
      file,
    };
  }

  function handleInputFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    showLoading("Scanning folder…", "Reading your files on-device");
    setTimeout(() => {
      const first = files[0];
      const relative = first.webkitRelativePath || first.name;
      const folderName = relative.split("/")[0] || "Selected folder";
      const rawEntries = files.slice(0, MAX_PICKED_FILES).map((file) => {
        const path = file.webkitRelativePath || file.name;
        const pieces = path.split("/");
        return { file, relativePath: pieces.length > 1 ? pieces.slice(1).join("/") : file.name };
      });
      finishImport(rawEntries, folderName);
    }, 80);
  }

  // ---------- Event wiring ----------

  els.trashButton.addEventListener("click", openTrash);
  els.settingsButton.addEventListener("click", openSettings);
  els.libraryChip.addEventListener("click", openPermissionSheet);
  els.keepButton.addEventListener("click", () => decide("keep"));
  els.deleteButton.addEventListener("click", () => decide("delete"));
  els.moreButton.addEventListener("click", openCardMenu);
  els.detailsButton.addEventListener("click", () => openDetails());

  els.filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (button) setFilter(button.dataset.filter);
  });

  els.scrim.addEventListener("click", () => {
    const action = scrimAction;
    hideScrim();
    if (action) action();
  });

  $("#closeDetails").addEventListener("click", closeDetails);
  $("#detailOpen").addEventListener("click", () => {
    const file = state.files.find((entry) => entry.id === els.detailsPop.dataset.fileId) || currentFile();
    closeDetails();
    if (file) openFile(file);
  });
  $("#detailOpenWith").addEventListener("click", () => {
    const file = state.files.find((entry) => entry.id === els.detailsPop.dataset.fileId) || currentFile();
    closeDetails();
    if (file) openWith(file);
  });

  $$("[data-menu-action]", els.cardMenu).forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.menuAction;
      const file = state.files.find((entry) => entry.id === els.cardMenu.dataset.fileId) || currentFile();
      closeCardMenu();
      if (!file) return;
      if (action === "open") openFile(file);
      if (action === "openwith") openWith(file);
      if (action === "details") openDetails(file);
      if (action === "folder") copyPath(file);
    });
  });

  $("#trashBack").addEventListener("click", () => closeScreen(els.trashScreen));
  $("#settingsBack").addEventListener("click", () => closeScreen(els.settingsScreen));
  $("#emptyTrashButton").addEventListener("click", askEmptyTrash);
  $("#privacyButton").addEventListener("click", openPrivacy);
  $("#permissionsButton").addEventListener("click", openPermissionSheet);
  $("#resetDemoButton").addEventListener("click", askResetDemo);
  $("#folderSetting").addEventListener("click", openPermissionSheet);
  $("#closePrivacy").addEventListener("click", closePrivacy);
  $("#privacyGotIt").addEventListener("click", closePrivacy);
  $("#chooseFolderButton").addEventListener("click", chooseFolder);
  $("#useDemoButton").addEventListener("click", () => {
    resetDemo();
    hideSheet(els.permissionSheet);
    showToast("Using the demo library");
  });
  $("#shareFileButton").addEventListener("click", () => shareFile());
  $("#downloadFileButton").addEventListener("click", () => downloadFile());
  els.settingsAutoToggle.addEventListener("click", () => setAutoDelete(!state.autoDelete));
  els.trashAutoToggle.addEventListener("click", () => setAutoDelete(!state.autoDelete));

  $$(".sheet-close").forEach((button) => {
    button.addEventListener("click", () => hideSheet(button.closest(".sheet")));
  });

  $("#themeSegment").addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme-choice]");
    if (!button) return;
    applyTheme(button.dataset.themeChoice);
    persist();
    showToast(`${state.theme === "dark" ? "Dark" : "Light"} theme on`);
  });

  $("#confirmCancel").addEventListener("click", closeConfirm);
  $("#confirmOk").addEventListener("click", () => {
    const action = confirmAction;
    closeConfirm();
    if (action) setTimeout(action, 80);
  });
  els.confirmModal.addEventListener("click", (event) => {
    if (event.target === els.confirmModal) closeConfirm();
  });
  els.privacyModal.addEventListener("click", (event) => {
    if (event.target === els.privacyModal) closePrivacy();
  });

  els.toastAction.addEventListener("click", () => {
    const action = toastUndo;
    toastUndo = null;
    if (action) action();
  });

  els.folderInput.addEventListener("change", (event) => {
    handleInputFiles(event.target.files);
    event.target.value = "";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!els.confirmModal.hidden) return closeConfirm();
      if (!els.privacyModal.hidden) return closePrivacy();
      if (!els.openWithSheet.hidden) return hideSheet(els.openWithSheet);
      if (!els.permissionSheet.hidden) return hideSheet(els.permissionSheet);
      if (!els.detailsPop.hidden) return closeDetails();
      if (!els.cardMenu.hidden) return closeCardMenu();
      if (!els.trashScreen.hidden) return closeScreen(els.trashScreen);
      if (!els.settingsScreen.hidden) return closeScreen(els.settingsScreen);
      return;
    }
    if (!els.trashScreen.hidden || !els.settingsScreen.hidden || !els.permissionSheet.hidden || !els.openWithSheet.hidden || !els.confirmModal.hidden || !els.privacyModal.hidden) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      decide("keep");
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      decide("delete");
    }
    if (event.key.toLowerCase() === "k") decide("keep");
    if (event.key.toLowerCase() === "d") decide("delete");
  });

  function updateClock() {
    const now = new Date();
    $("#statusTime").textContent = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(now).replace(" ", "");
  }

  // Auto-delete housekeeping on launch.
  if (state.autoDelete) {
    const cutoff = Date.now() - AUTO_DELETE_DAYS * DAY;
    state.trash = state.trash.filter((item) => item.deletedAt >= cutoff);
  }

  applyTheme(state.theme);
  updateClock();
  setInterval(updateClock, 30000);
  renderHeader();
  renderDeck();
  updateSwitches();
  persist();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
