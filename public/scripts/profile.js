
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

async function viewPlant(plantId) {
    try {
        const response = await fetch(`/calendar/plant/${plantId}`);
        const data = await response.json();

        if (data.success) {
            const plant = data.plant;
            const events = data.events || [];

            const completedEvents = events.filter(e => e.DateStatus && e.DateStatus.name === 'Выполнен').length;
            const totalEvents = events.length;

            const safePlantName = plant.name.replace(/'/g, "\\'");

            const content = `
                <img src="${plant.imagePath}" class="plant-detail-image" alt="${plant.name}">
                <div class="priv">
                <h3 class="daycon">${plant.name}</h3>
                <p class="baza"><strong>Дата посадки:</strong> ${new Date(plant.plantingDate).toLocaleDateString('ru-RU')}</p>
                <p class="baza"><strong>Вид:</strong> ${plant.plantType}</p>
                <p class="baza"><strong>Полив:</strong> ${plant.watering}</p>
                <p class="baza"><strong>Приватность:</strong> ${plant.privacy}</p>
                ${plant.description ? `<p class="umni"<strong>Описание:</strong> ${plant.description}</p>` : ''}
                <div class="hz">
                    <p class="stat"><strong>Статистика:</strong></p>
                    <p class="nihii">Всего событий: ${totalEvents}</p>
                    <p class="nihii">Выполнено: ${completedEvents}</p>
                    <p class="nihii">Осталось: ${totalEvents - completedEvents}</p>
                </div>
                <div class="durak">
    <button class="puk mans" onclick="window.location.href='/calendar/edit/${plant.id}'">Редактировать</button>
    <button class="puk cancel mans" onclick="openDeletePlantModal(${plant.id}, '${safePlantName}')">Удалить</button>
</div>
            `;

            document.getElementById('plantDetailContent').innerHTML = content;
            openModal('viewPlantModal');
        }
    } catch (error) {
        console.error('Ошибка загрузки растения:', error);
    }
}

let currentDeletePlantId = null;
let currentDeletePlantName = '';

function openDeletePlantModal(plantId, plantName) {
    currentDeletePlantId = plantId;
    currentDeletePlantName = plantName;
    document.getElementById('deletePlantText').textContent =
        `Вы уверены, что хотите удалить растение "${plantName}"? Это также удалит все связанные с ним события.`;
    openModal('deletePlantModal');
}

function confirmDeletePlant() {
    if (currentDeletePlantId) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = `/calendar/delete/${currentDeletePlantId}`;
        document.body.appendChild(form);
        form.submit();
    }
}

async function toggleEvent(eventId) {
    try {
        const response = await fetch(`/calendar/event/${eventId}/toggle`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        if (data.success) {
            if (document.getElementById('eventModal').classList.contains('active')) {
                openEventModal(eventId);
            } else {
                location.reload();
            }
        } else {
            alert('Не удалось изменить статус события');
        }
    } catch (error) {
        console.error('Ошибка обновления события:', error);
        alert('Произошла ошибка при обновлении статуса');
    }
}

function openAddEventModal(date) {
    document.getElementById('eventDate').value = date;
    openModal('addEventModal');
}

const descriptionInput = document.getElementById('descriptionInput');
const charCount = document.getElementById('charCount');
if (descriptionInput && charCount) {
    charCount.textContent = descriptionInput.value.length;
    descriptionInput.addEventListener('input', function () {
        charCount.textContent = this.value.length;
    });
}

const avatarInput = document.getElementById('avatarInput');
if (avatarInput) {
    avatarInput.addEventListener('change', function () {
        const fileNameSpan = document.getElementById('avatarFileName');
        fileNameSpan.textContent = this.files && this.files.length > 0 ? this.files[0].name : 'Файл не выбран';
    });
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

async function openEventModal(eventId) {
    try {
        const response = await fetch(`/calendar/event/${eventId}`);
        const data = await response.json();

        if (data.success) {
            const event = data.event;

            const eventDate = new Date(event.eventDate).toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            const statusClass = event.status === 'Выполнен' ? 'completed' : 'not-completed';
            const statusText = event.status === 'Выполнен' ? '♥ Выполнено' : 'Ожидает выполнения...';
            const buttonText = event.status === 'Выполнен' ? 'Отметить как невыполненное' : 'Отметить как выполненное';

            let imageHtml = '';
            if (event.imagePath) {
                imageHtml = `<img src="${event.imagePath}" class="event-detail-image" alt="Фото события">`;
            }

            const content = `
                ${imageHtml}
                <h3 style="font-family: 'Montserrat Alternates'; font-size: 28px; color: #588157; margin-bottom: 20px;">
                    ${event.name}
                </h3>
                
                <div class="event-status ${statusClass}">
                    ${statusText}
                </div>
                
                <div class="event-info-grid">
                    <div class="event-info-item">
                        <div class="event-info-label">Растение</div>
                        <div class="event-info-value">${event.plant.name}</div>
                    </div>
                    <div class="event-info-item">
                        <div class="event-info-label">Тип растения</div>
                        <div class="event-info-value">${event.plant.type}</div>
                    </div>
                    <div class="event-info-item">
                        <div class="event-info-label">Дата события</div>
                        <div class="event-info-value">${eventDate}</div>
                    </div>
                </div>
                
                ${event.description ? `
                    <div class="event-description">
                        <strong class="sila">Описание:</strong>
                        ${event.description}
                    </div>
                ` : ''}
                
                <!-- Кнопка для изменения статуса -->
                <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
                    <button class="puk" onclick="toggleEventFromModal(${event.id})">
                        ${buttonText}
                    </button>
                </div>
            `;

            document.getElementById('eventModalContent').innerHTML = content;
            openModal('eventModal');
        } else {
            alert('Не удалось загрузить информацию о событии');
        }
    } catch (error) {
        console.error('Ошибка загрузки события:', error);
        alert('Произошла ошибка при загрузке данных');
    }
}

async function toggleEventFromModal(eventId) {
    try {
        const response = await fetch(`/calendar/event/${eventId}/toggle`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        if (data.success) {
            openEventModal(eventId);
            location.reload();
        } else {
            alert('Не удалось изменить статус события');
        }
    } catch (error) {
        console.error('Ошибка обновления события:', error);
        alert('Произошла ошибка при обновлении статуса');
    }
}

const eventImageInput = document.getElementById('eventImage');
if (eventImageInput) {
    eventImageInput.addEventListener('change', function () {
        const fileNameSpan = document.getElementById('eventImageName');
        if (this.files && this.files.length > 0) {
            fileNameSpan.textContent = this.files[0].name;
        } else {
            fileNameSpan.textContent = 'Файл не выбран';
        }
    });
}

function togglePasswordSection() {
    const header = document.querySelector('.password-section-header');
    const content = document.getElementById('passwordSection');

    header.classList.toggle('active');
    content.classList.toggle('active');
}

function checkPasswordStrength(input) {
    const password = input.value;
    const strengthBar = document.getElementById('strengthBar');

    if (!strengthBar) return;

    if (password.length === 0) {
        strengthBar.className = 'strength-bar';
        return;
    }

    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    strengthBar.className = 'strength-bar';

    if (strength <= 2) {
        strengthBar.classList.add('weak');
    } else if (strength <= 4) {
        strengthBar.classList.add('medium');
    } else {
        strengthBar.classList.add('strong');
    }
}

function checkPasswordMatch() {
    const newPassword = document.getElementById('newPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    const hint = document.getElementById('passwordMatchHint');

    if (!newPassword || !confirmPassword || !hint) return;

    if (confirmPassword.value.length === 0) {
        hint.textContent = '';
        return;
    }

    if (newPassword.value === confirmPassword.value) {
        hint.textContent = '✅ Пароли совпадают';
        hint.style.color = '#588157';
    } else {
        hint.textContent = '❌ Пароли не совпадают';
        hint.style.color = '#DDBDD5';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const descriptionInput = document.getElementById('descriptionInput');
    const charCount = document.getElementById('charCount');
    if (descriptionInput && charCount) {
        charCount.textContent = descriptionInput.value.length;
        descriptionInput.addEventListener('input', function () {
            charCount.textContent = this.value.length;
        });
    }

    const avatarInput = document.getElementById('avatarInput');
    if (avatarInput) {
        avatarInput.addEventListener('change', function () {
            const fileNameSpan = document.getElementById('avatarFileName');
            fileNameSpan.textContent = this.files && this.files.length > 0 ? this.files[0].name : 'Файл не выбран';
        });
    }
});

class MobileVerticalCalendar {
    constructor() {
        this.originalGridHTML = null;
        this.init();
        window.addEventListener('resize', () => this.init());
    }

    init() {
        const calendar = document.querySelector('.calendar');
        if (!calendar) return;

        const calendarGrid = calendar.querySelector('.calendar-grid');
        if (calendarGrid && !this.originalGridHTML) {
            this.originalGridHTML = calendarGrid.innerHTML;
        }

        if (window.innerWidth <= 480) {
            this.setupVerticalView(calendar);
        } else {
            this.disableVerticalView(calendar);
        }
    }

    setupVerticalView(calendar) {
        if (calendar.classList.contains('mobile-vertical')) return;
        
        calendar.classList.add('mobile-vertical');
        
        const dayCells = document.querySelectorAll('.calendar-day-cell');
        const weekDays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
        
        const weeks = this.groupIntoWeeks(dayCells);
        this.renderVerticalWeeks(calendar, weeks, weekDays);
    }

    disableVerticalView(calendar) {
        if (!calendar.classList.contains('mobile-vertical')) return;
        
        calendar.classList.remove('mobile-vertical');
        
        const calendarGrid = calendar.querySelector('.calendar-grid');
        if (calendarGrid && this.originalGridHTML) {
            calendarGrid.innerHTML = this.originalGridHTML;
        }
    }

    groupIntoWeeks(dayCells) {
        const weeks = [];
        let currentWeek = [];
        
        const emptyCells = document.querySelectorAll('.calendar-empty-cell');
        const allCells = [...emptyCells, ...dayCells];
        
        allCells.forEach((cell, index) => {
            currentWeek.push(cell);
            
            if ((index + 1) % 7 === 0 || index === allCells.length - 1) {
                weeks.push([...currentWeek]);
                currentWeek = [];
            }
        });
        
        return weeks;
    }

    toggleWeek(weekBlock) {
        if (!weekBlock) return;
        
        weekBlock.classList.toggle('expanded');
        weekBlock.classList.toggle('collapsed');
        
        const toggleBtn = weekBlock.querySelector('.week-toggle');
        if (toggleBtn) {
            toggleBtn.textContent = weekBlock.classList.contains('expanded') ? '▼' : '▶';
        }
        
        console.log('Week toggled:', weekBlock.classList.contains('expanded') ? 'expanded' : 'collapsed');
    }

    renderVerticalWeeks(calendar, weeks, weekDays) {
        const calendarGrid = calendar.querySelector('.calendar-grid');
        if (!calendarGrid) return;

        const monthYear = document.querySelector('.yhodi')?.textContent || '';
        
        let weeksHtml = '';
        
        weeks.forEach((week, weekIndex) => {
            const dayCellsInWeek = week.filter(cell => cell.classList.contains('calendar-day-cell'));
            
            if (dayCellsInWeek.length === 0) return;
            
            const firstDay = dayCellsInWeek[0]?.querySelector('.calendar-day-number')?.textContent || '';
            const lastDay = dayCellsInWeek[dayCellsInWeek.length-1]?.querySelector('.calendar-day-number')?.textContent || '';
            
            let daysHtml = '';
            
            for (let i = 0; i < 7; i++) {
                const cell = week[i];
                
                if (cell && cell.classList.contains('calendar-day-cell')) {
                    const dayNumber = cell.querySelector('.calendar-day-number')?.textContent || '';
                    const events = cell.querySelectorAll('.calendar-event-item');
                    const dateStr = cell.querySelector('.calendar-add-event-btn')?.getAttribute('onclick')?.match(/'([^']+)'/)?.[1] || '';
                    
                    let eventsHtml = '';
                    if (events.length > 0) {
                        events.forEach(event => {
                            const eventClasses = event.className;
                            const eventName = event.textContent.trim();
                            const hasPhoto = event.querySelector('span') ? '📷' : '';
                            const onclickAttr = event.getAttribute('onclick') || '';
                            
                            eventsHtml += `
                                <div class="event-item ${eventClasses}" onclick="${onclickAttr}">
                                    <span class="event-emoji">${hasPhoto}</span>
                                    <span class="event-name">${eventName.replace('📷', '').trim()}</span>
                                </div>
                            `;
                        });
                    } else {
                        eventsHtml = '<div class="empty-day">Нет событий</div>';
                    }
                    
                    daysHtml += `
                        <div class="day-row">
                            <div class="day-info">
                                <div class="day-name">${weekDays[i]}</div>
                                <div class="day-number">${dayNumber}</div>
                            </div>
                            <div class="day-events">
                                ${eventsHtml}
                            </div>
                            <button class="add-event-btn" onclick="openAddEventModal('${dateStr}')">+</button>
                        </div>
                    `;
                } else {
                    daysHtml += `
                        <div class="day-row empty">
                            <div class="day-info">
                                <div class="day-name">${weekDays[i]}</div>
                                <div class="day-number">-</div>
                            </div>
                            <div class="day-events">
                                <div class="empty-day">Нет дня</div>
                            </div>
                            <button class="add-event-btn" style="opacity: 0.3; pointer-events: none;">+</button>
                        </div>
                    `;
                }
            }
            
            weeksHtml += `
                <div class="week-block collapsed" data-week="${weekIndex + 1}">
                    <div class="week-header" onclick="mobileVerticalCalendar.toggleWeek(this.parentElement)">
                        <span class="week-title">Неделя ${weekIndex + 1}</span>
                        <span class="week-dates">${firstDay} - ${lastDay} ${monthYear}</span>
                        <span class="week-toggle">▶</span>
                    </div>
                    <div class="week-days">
                        ${daysHtml}
                    </div>
                </div>
            `;
        });
        
        calendarGrid.innerHTML = weeksHtml;
    }
}

let mobileVerticalCalendar;
document.addEventListener('DOMContentLoaded', () => {
    mobileVerticalCalendar = new MobileVerticalCalendar();
});

const originalChangeMonth = window.changeMonth;
window.changeMonth = function(delta) {
    if (originalChangeMonth) {
        originalChangeMonth(delta);
        setTimeout(() => {
            if (window.innerWidth <= 480) {
                const calendar = document.querySelector('.calendar');
                const calendarGrid = calendar?.querySelector('.calendar-grid');
                if (calendarGrid && mobileVerticalCalendar) {
                    mobileVerticalCalendar.originalGridHTML = calendarGrid.innerHTML;
                    mobileVerticalCalendar.init();
                }
            }
        }, 100);
    }
};

window.toggleWeek = function(weekBlock) {
    if (mobileVerticalCalendar) {
        mobileVerticalCalendar.toggleWeek(weekBlock);
    }
};