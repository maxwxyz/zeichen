.PHONY: build test browser-test release app app-dev

build:
	python3 scripts/build.py

test: build
	@for file in zeichen.js tools.js keys.js search-data.js sw.js; do node --check "$$file" || exit 1; done
	python3 -c 'from scripts.release import verify; verify()'

browser-test: test
	swift scripts/test-search.swift

release: test
	python3 scripts/release.py

# Desktop app (Tauri). Needs Rust and Node.js; see app/README.md.
# On macOS only Zeichen.app: the DMG step needs permission to control the Finder.
APP_BUNDLES := $(if $(filter Darwin,$(shell uname)),--bundles app,)

app: test
	python3 -m scripts.app_web
	touch app/src-tauri/build.rs  # the build year in the menu comes from build.rs
	cd app && npm ci && npx tauri build $(APP_BUNDLES)

app-dev: build
	python3 -m scripts.app_web
	cd app && npm ci && npx tauri dev
