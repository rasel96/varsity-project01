const fileInput = document.getElementById('paperInput');
const loadingState = document.getElementById('loadingState');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultContainer = document.getElementById('resultContainer');
const resultText = document.getElementById('analysisOutput');

// Update filename when file selected
fileInput.addEventListener('change', e => {
  if (e.target.files[0]) {
    document.getElementById('fileName').innerText = e.target.files[0].name;
    document.getElementById('fileName').style.color = '#3b82f6';
  }
});

async function analyzePaper() {
  const emailInput = document.getElementById('userEmail');

  // 1. Validation checks
  if (!fileInput.files[0]) return alert('Please select a PDF file first.');
  if (!emailInput.value) return alert('Please enter your Gmail address.');

  // 2. UI: Show Loading
  loadingState.classList.remove('hidden');
  analyzeBtn.classList.add('hidden');
  resultContainer.classList.add('hidden');

  const formData = new FormData();
  formData.append('paper', fileInput.files[0]);
  formData.append('email', emailInput.value); // NEW: Send email

  try {
    console.log('Sending request to backend...');

    // 3. Connect to Backend
    const response = await fetch('http://127.0.0.1:3001/analyze', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Server Error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Data received:', data);

    // 4. Display Result
    resultText.innerText = data.summary;

    // 5. Show Box
    loadingState.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    analyzeBtn.classList.remove('hidden');
  } catch (error) {
    console.error('Frontend Error:', error);
    alert(
      "Connection Failed!\n\n1. Check if 'node server.js' is running.\n2. Check n8n Webhook.\n\nDetails: " +
        error.message
    );

    loadingState.classList.add('hidden');
    analyzeBtn.classList.remove('hidden');
  }
}
