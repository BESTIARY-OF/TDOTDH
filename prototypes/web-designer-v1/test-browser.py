#!/usr/bin/env python3
"""
Simple script to load the page and capture console errors.
Uses selenium if available, otherwise just opens in default browser.
"""

import os
import sys
import time

try:
    target_url = os.environ.get('TDOTDH_URL', 'http://127.0.0.1:5174/')
    from selenium import webdriver
    from selenium.webdriver.chrome.options import Options
    from selenium.common.exceptions import WebDriverException
    
    print("[TEST] Using Selenium to capture browser console...")
    
    chrome_options = Options()
    chrome_options.add_argument('--headless')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--no-sandbox')
    
    driver = webdriver.Chrome(options=chrome_options)
    driver.get(target_url)
    
    time.sleep(3)  # Wait for page to load and execute
    
    # Get console logs
    logs = driver.get_log('browser')
    
    print("\n=== BROWSER CONSOLE OUTPUT ===")
    for entry in logs:
        level = entry['level']
        message = entry['message']
        print(f"[{level}] {message}")
    
    print("\n=== PAGE SOURCE (first 500 chars) ===")
    print(driver.page_source[:500])
    
    driver.quit()
    
except ImportError:
    print("[ERROR] Selenium not installed. Opening in default browser instead...")
    import webbrowser
    webbrowser.open(os.environ.get('TDOTDH_URL', 'http://127.0.0.1:5174/'))
    print("Please check the browser console manually and paste errors here.")
    
except Exception as e:
    print(f"[ERROR] {e}")
    sys.exit(1)
