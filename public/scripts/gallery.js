function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.classList.add('modal-open');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.classList.remove('modal-open');
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function (e) {
        if (e.target === this) {
            this.classList.remove('active');
            document.body.classList.remove('modal-open');
        }
    });
});

async function openPlantModal(plantId) {
    try {
        const response = await fetch(`/gallery/plant/${plantId}`);
        const data = await response.json();

        if (data.success) {
            const plant = data.plant;

            const plantDate = new Date(plant.plantingDate).toLocaleDateString('ru-RU');

            const content = `
                        <img src="${plant.imagePath}" class="plant-detail-image" alt="${plant.name}">
                        
                        <div class="pric">
                            <h3 class="daycon">${plant.name}</h3>
                            <div class="plant-detail-item">
                                <div class="plant-info-label">Вид:</div>
                                <div class="plant-info-value">${plant.plantType}</div>
                            </div>
                            <div class="plant-detail-item">
                                <div class="plant-info-label">Полив:</div>
                                <div class="plant-info-value">${plant.watering}</div>
                            </div>
                            <div class="plant-detail-item">
                                <div class="plant-info-label">Дата посадки:</div>
                                <div class="plant-info-value">${plantDate}</div>
                            </div>
                            <div class="plant-detail-item">
                                <div class="plant-info-label">Владелец:</div>
                                <div class="plant-info-value">${plant.ownerName}</div>
                            </div>
                            <div class="plant-description">
                                <strong class="allo">Описание:</strong>
                                ${plant.description}
                            </div>
                        </div>

                        
                    `;

            document.getElementById('plantModalContent').innerHTML = content;
            openModal('plantModal');
        } else {
            alert('Не удалось загрузить информацию о растении');
        }
    } catch (error) {
        console.error('Ошибка загрузки растения:', error);
        alert('Произошла ошибка при загрузке данных');
    }
}

function showNotifications() {
    const notifications = document.querySelectorAll('.notification');
    notifications.forEach((notification, index) => {
        setTimeout(() => {
            notification.style.display = 'block';
            setTimeout(() => {
                notification.classList.add('fade-out');
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }, index * 500);
    });
}
document.addEventListener('DOMContentLoaded', showNotifications);


document.querySelectorAll('select[name="type"], select[name="owner"], select[name="sort"]').forEach(select => {
    select.addEventListener('change', function () {
        document.getElementById('filterForm').submit();
    });
});
