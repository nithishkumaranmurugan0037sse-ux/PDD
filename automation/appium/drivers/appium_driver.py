import requests
from automation.appium.config.settings import (
    APPIUM_SERVER_URL, APK_PATH, DEVICE_NAME, ANDROID_PLATFORM_VERSION
)


def is_appium_healthy() -> bool:
    try:
        r = requests.get(f"{APPIUM_SERVER_URL}/status", timeout=5)
        return r.status_code == 200
    except Exception:
        return False


def create_android_driver():
    from appium import webdriver
    from appium.options.android import UiAutomator2Options

    options = UiAutomator2Options()
    options.platform_name = "Android"
    options.automation_name = "UiAutomator2"
    options.device_name = DEVICE_NAME
    options.platform_version = ANDROID_PLATFORM_VERSION
    options.app = APK_PATH
    options.auto_grant_permissions = True
    options.new_command_timeout = 120
    return webdriver.Remote(APPIUM_SERVER_URL, options=options)
