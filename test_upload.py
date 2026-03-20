import requests

url = "http://localhost:8000/api/upload/9/"
files = {'file': ('sample_cdr.csv', open('data/sample_cdr.csv', 'rb'))}

print("Uploading...")
response = requests.post(url, files=files)
print(f"Status: {response.status_code}")
print(f"Response: {response.text}")
