import os
import json
import openpyxl
from openpyxl.styles import PatternFill, Font, Alignment, Border, Side
from openpyxl.utils import get_column_letter

BASE_DIR = r"C:\Users\HP\Desktop\portfolio_version_2\docs\seo_implementation\reference\pages_content"

os.makedirs(os.path.join(BASE_DIR, "rules"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "personas", "french"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "personas", "english"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "pages", "fr", "homepage"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "pages", "en", "homepage"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "quality_assurance"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "logs"), exist_ok=True)

print("Base directories created successfully in:", BASE_DIR)

