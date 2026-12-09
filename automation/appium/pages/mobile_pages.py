from appium.webdriver.common.appiumby import AppiumBy


class MobileBasePage:
    def __init__(self, driver):
        self.driver = driver

    def tap_accessibility(self, label: str):
        el = self.driver.find_element(AppiumBy.ACCESSIBILITY_ID, label)
        el.click()


class MobileAuthPage(MobileBasePage):
    SIGN_IN_TAB = "Sign In"
    REGISTER_TAB = "Register"


class MobileDashboardPage(MobileBasePage):
    UPLOAD_VCF_BTN = "Upload VCF"
    RESULTS_BTN = "Results"
