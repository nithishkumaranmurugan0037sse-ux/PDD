from selenium.webdriver.common.by import By
from automation.selenium.pages.base_page import BasePage


class VcfUploadPage(BasePage):
    def load(self):
        self.open_route("upload-vcf")

    def click_load_synthetic_sample(self):
        self.safe_click(By.XPATH, "//button[contains(., 'Load Synthetic Sample VCF')]")
