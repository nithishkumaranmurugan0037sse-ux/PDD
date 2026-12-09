from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from automation.selenium.config.settings import IMPLICIT_WAIT_SEC, PAGE_LOAD_TIMEOUT_SEC


def create_chrome_driver(mobile_viewport: bool = False) -> webdriver.Chrome:
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument("--disable-extensions")
    if mobile_viewport:
        options.add_argument("--window-size=390,844")
    else:
        options.add_argument("--window-size=1440,900")
    options.set_capability("goog:loggingPrefs", {"browser": "ALL"})

    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(IMPLICIT_WAIT_SEC)
    driver.set_page_load_timeout(PAGE_LOAD_TIMEOUT_SEC)
    return driver
