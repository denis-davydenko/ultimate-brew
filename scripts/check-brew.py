# /// script
# requires-python = ">=3.13,<3.14"
# dependencies = ["playwright==1.66.1"]
# ///
"""Exercise both recipes on a local Vite preview with a virtual clock."""

import sys
from datetime import datetime, timedelta, timezone

from playwright.sync_api import expect, sync_playwright

recipes = {
    "The Ultimate V60": [5, 5, 35, 30, 5, 30, 5, 15],
    "4:6 by Tetsu Kasuya": [5, 40] * 4 + [5, 15],
}

with sync_playwright() as playwright, playwright.chromium.launch() as browser:
    page = browser.new_page()
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    page.clock.install(time=start)
    page.clock.pause_at(start + timedelta(seconds=1))
    page.goto(f"http://127.0.0.1:{int(sys.argv[1])}/", wait_until="domcontentloaded")
    brew = page.get_by_role("button", name="Brew!")
    active = page.locator(".step--active")

    for name, durations in recipes.items():
        page.locator("select").select_option(label=name)
        brew.click()
        page.clock.fast_forward(1000)
        page.get_by_role("button", name="Cancel").click()
        expect(active).to_have_count(0)
        page.clock.fast_forward(1000)
        brew.click()
        expect(page.locator(".step")).to_have_count(len(durations))
        for index, seconds in enumerate(durations):
            expect(page.locator(".step").nth(index)).to_contain_class("step--active")
            page.clock.fast_forward(seconds * 1000 - 20)
            assert float(active.evaluate("el => el.style.getPropertyValue('--step-progress')")) > 0.99
            page.clock.fast_forward(40)
        expect(brew).to_be_visible()
        expect(active).to_have_count(0)
        page.clock.fast_forward(1000)
        print(f"{name} passed ({sum(durations)}s simulated)")
