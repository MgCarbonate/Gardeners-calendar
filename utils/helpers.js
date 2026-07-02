function calculateAge(plantingDate) {
    if (!plantingDate) return 'неизвестно';
    
    const plant = new Date(plantingDate);
    const now = new Date();
    
    const diffTime = Math.abs(now - plant);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 7) {
        return diffDays + ' ' + getDaysWord(diffDays);
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return weeks + ' ' + getWeeksWord(weeks);
    } else {
        const months = Math.floor(diffDays / 30);
        return months + ' ' + getMonthsWord(months);
    }
}

function getDaysWord(days) {
    if (days === 1) return 'день';
    if (days >= 2 && days <= 4) return 'дня';
    return 'дней';
}

function getWeeksWord(weeks) {
    if (weeks === 1) return 'неделя';
    if (weeks >= 2 && weeks <= 4) return 'недели';
    return 'недель';
}

function getMonthsWord(months) {
    if (months === 1) return 'месяц';
    if (months >= 2 && months <= 4) return 'месяца';
    return 'месяцев';
}

function formatDate(date) {
    if (!date) return '';
    return new Date(date).toLocaleDateString('ru-RU');
}

module.exports = {
    calculateAge,
    formatDate
};