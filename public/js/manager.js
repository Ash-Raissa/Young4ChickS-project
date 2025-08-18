// // Rejection Modal Handling
// document.addEventListener('DOMContentLoaded', function() {
//   const modal = document.getElementById('rejectModal');
//   const rejectBtns = document.querySelectorAll('.reject-btn');
//   const closeBtn = document.querySelector('.close');
//   const cancelBtn = document.getElementById('cancelReject');
//   const rejectForm = document.getElementById('rejectForm');
  
//   if (rejectBtns) {
//     rejectBtns.forEach(btn => {
//       btn.addEventListener('click', function() {
//         const requestId = this.getAttribute('data-id');
//         rejectForm.action = `/manager/requests/reject/${requestId}`;
//         modal.style.display = 'block';
//       });
//     });
//   }
  
//   if (closeBtn) {
//     closeBtn.addEventListener('click', function() {
//       modal.style.display = 'none';
//     });
//   }
  
//   if (cancelBtn) {
//     cancelBtn.addEventListener('click', function() {
//       modal.style.display = 'none';
//     });
//   }
  
//   window.addEventListener('click', function(event) {
//     if (event.target === modal) {
//       modal.style.display = 'none';
//     }
//   });
  
//   // Flash message auto-close
//   const flashMessages = document.querySelectorAll('.flash-message');
//   flashMessages.forEach(msg => {
//     setTimeout(() => {
//       msg.style.opacity = '0';
//       setTimeout(() => msg.remove(), 500);
//     }, 3000);
//   });
  
//   // Initialize charts if they exist
//   if (document.getElementById('monthlyChart')) {
//     initMonthlyChart();
//   }
// });

// function initMonthlyChart() {
//   fetch('/manager/api/monthly-distribution')
//     .then(response => response.json())
//     .then(data => {
//       const ctx = document.getElementById('monthlyChart').getContext('2d');
      
//       const categories = ['broiler', 'layer', 'exotic'];
//       const months = Array.from(new Set(data.map(item => `${item.year}-${item.month}`))).sort();
      
//       const datasets = categories.map(category => {
//         return {
//           label: category.charAt(0).toUpperCase() + category.slice(1),
//           data: months.map(month => {
//             const [year, monthNum] = month.split('-');
//             const found = data.find(item => 
//               item.category === category && 
//               item.year === parseInt(year) && 
//               item.month === parseInt(monthNum)
//             );
//             return found ? found.count : 0;
//           }),
//           backgroundColor: category === 'broiler' ? '#4CAF50' : 
//                          category === 'layer' ? '#2196F3' : '#FF9800'
//         };
//       });
      
//       new Chart(ctx, {
//         type: 'bar',
//         data: {
//           labels: months.map(month => {
//             const [year, monthNum] = month.split('-');
//             return new Date(year, monthNum - 1).toLocaleString('default', { month: 'short' });
//           }),
//           datasets: datasets
//         },
//         options: {
//           responsive: true,
//           scales: {
//             x: {
//               stacked: true,
//             },
//             y: {
//               stacked: true,
//               beginAtZero: true
//             }
//           }
//         }
//       });
//     });
// }