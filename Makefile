.PHONY: build test browser-test release

build:
	python3 scripts/build.py

test: build
	@for file in zeichen.js tools.js keys.js search-data.js sw.js; do node --check "$$file" || exit 1; done
	python3 -c 'from scripts.release import verify; verify()'

browser-test: test
	swift scripts/test-search.swift

release: test
	python3 scripts/release.py
