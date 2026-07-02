let currentUserId = null;
        let currentPlantId = null;

        function openModal(modalId) {
            document.getElementById(modalId).classList.add('active');
            document.body.classList.add('modal-open');
        }

        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
            document.body.classList.remove('modal-open');
        }

        function selectUser(userId) {
            window.location.href = '/admin?userId=' + userId;
        }

        async function openEditModal(userId) {
            try {
                const response = await fetch(`/admin/user/${userId}`);
                const userData = await response.json();

                if (userData.success) {
                    document.getElementById('editName').value = userData.user.Client ? userData.user.Client.name : '';
                    document.getElementById('editLogin').value = userData.user.login || '';
                    document.getElementById('editDescription').value = userData.user.Client && userData.user.Client.description ? userData.user.Client.description : '';
                    document.getElementById('editRole').value = userData.user.Role.name;
                    document.getElementById('editUserForm').action = '/admin/user/edit/' + userData.user.id;

                    openModal('editUserModal');
                }
            } catch (error) {
                console.error('Ошибка загрузки данных пользователя:', error);
            }
        }

        function openDeleteModal(button) {
            const userId = button.getAttribute('data-user-id');

            fetch(`/admin/user/${userId}`)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        const userName = data.user.Client ? data.user.Client.name : data.user.login;
                        currentUserId = userId;
                        document.getElementById('deleteUserText').textContent =
                            'Вы уверены, что хотите удалить пользователя "' + userName + '"? Это также удалит все его растения.';
                        openModal('deleteUserModal');
                    }
                })
                .catch(error => {
                    console.error('Ошибка загрузки данных пользователя:', error);
                });
        }

        function confirmDeleteUser() {
            if (currentUserId) {
                window.location.href = '/admin/user/delete/' + currentUserId;
            }
        }

        async function openPlantDetailModal(plantId) {
            try {
                const response = await fetch(`/admin/plant/${plantId}`);
                const data = await response.json();

                if (data.success) {
                    const plant = data.plant;

                    const plantDate = new Date(plant.plantingDate).toLocaleDateString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    });

                    const content = `
                <img src="${plant.imagePath || '/image/luk.png'}" class="plant-detail-image" alt="${plant.name}">
                
                
                <div class="priv">
                    <h3 class="plant-detail-name">${plant.name}</h3>
                    <div class="plant-detail-item">
                        <div class="plant-detail-label">Владелец:</div>
                        <div class="plant-detail-value">${plant.userName}</div>
                    </div>
                    <div class="plant-detail-item">
                        <div class="plant-detail-label">Тип растения:</div>
                        <div class="plant-detail-value">${getPlantTypeName(plant.plantTypeId)}</div>
                    </div>
                    <div class="plant-detail-item">
                        <div class="plant-detail-label">Полив:</div>
                        <div class="plant-detail-value">${plant.watering}</div>
                    </div>
                    <div class="plant-detail-item">
                        <div class="plant-detail-label">Дата посадки:</div>
                        <div class="plant-detail-value">${plantDate}</div>
                    </div>

                     ${plant.description ? `
                    <div class="plant-detail-description">
                        <strong style="display: block; margin-bottom: 10px; color: #895737;">Описание:</strong>
                        ${plant.description}
                    </div>
                ` : ''}
                
                <div class="plant-detail-actions">
                    <button class="puk mans" onclick="editPlantFromDetail(${plant.id})">Редактировать</button>
                    <button class="puk cancel mans" onclick="deletePlantFromDetail(${plant.id}, '${plant.name.replace(/'/g, "\\'")}')">Удалить</button>
                </div>
                </div>
                
               
            `;

                    document.getElementById('plantDetailContent').innerHTML = content;
                    openModal('viewPlantModal');
                }
            } catch (error) {
                console.error('Ошибка загрузки растения:', error);
            }
        }

        function editPlantFromDetail(plantId) {
            closeModal('viewPlantModal');
            openPlantModal(plantId);
        }

        function deletePlantFromDetail(plantId, plantName) {
            closeModal('viewPlantModal');
            currentPlantId = plantId;
            document.getElementById('deletePlantText').textContent =
                'Вы уверены, что хотите удалить растение "' + plantName + '"?';
            openModal('deletePlantModal');
        }

        async function openPlantModal(plantId) {
            try {
                const response = await fetch('/admin/plant/' + plantId);
                const data = await response.json();

                if (data.success) {
                    const plant = data.plant;

                    document.getElementById('editPlantId').value = plant.id;
                    document.getElementById('editPlantName').value = plant.name;
                    document.getElementById('editPlantDescription').value = plant.description || '';
                    document.getElementById('plantOwner').textContent = plant.userName;
                    document.getElementById('plantType').textContent = getPlantTypeName(plant.plantTypeId);
                    document.getElementById('plantWatering').textContent = plant.watering;
                    document.getElementById('plantDate').textContent = new Date(plant.plantingDate).toLocaleDateString('ru-RU');

                    document.getElementById('editPlantForm').action = '/admin/plant/edit/' + plant.id;
                    openModal('editPlantModal');
                }
            } catch (error) {
                console.error('Ошибка загрузки растения:', error);
            }
        }

        function getPlantTypeName(typeId) {
            const plantTypes = {
                1: 'Цветок',
                2: 'Лук',
                3: 'Кактус',
                4: 'Трава',
                5: 'Овощ',
                6: 'Куст',
                7: 'Дерево'
            };
            return plantTypes[typeId] || 'Неизвестно';
        }

        function openDeletePlantModal(button) {
            const plantId = button.getAttribute('data-plant-id');

            fetch(`/admin/plant/${plantId}`)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        const plantName = data.plant.name;
                        currentPlantId = plantId;
                        document.getElementById('deletePlantText').textContent =
                            'Вы уверены, что хотите удалить растение "' + plantName + '"?';
                        openModal('deletePlantModal');
                    }
                })
                .catch(error => {
                    console.error('Ошибка загрузки данных растения:', error);
                });
        }

        function confirmDeletePlant() {
            if (currentPlantId) {
                const form = document.createElement('form');
                form.method = 'POST';
                form.action = '/admin/plant/delete/' + currentPlantId;
                document.body.appendChild(form);
                form.submit();
            }
        }

        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', function (e) {
                if (e.target === this) {
                    this.classList.remove('active');
                    document.body.classList.remove('modal-open');
                }
            });
        });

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