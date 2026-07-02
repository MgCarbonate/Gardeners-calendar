const express = require('express');
const session = require('express-session');
const sequelize = require('./database');
const initDatabase = require('./utils/initDatabase');
const flash = require('connect-flash');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); 

const app = express();
const PORT = 3004;

const profileController = require('./controllers/profileController');
const authController = require('./controllers/authController');
const adminController = require('./controllers/adminController');
const calendarController = require('./controllers/calendarController');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: 'garden-app-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
    httpOnly: true
}));

app.use(flash());

const helpers = require('./utils/helpers');

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user;
    res.locals.error = req.flash('error');
    res.locals.success = req.flash('success');
    res.locals.info = req.flash('info');
    res.locals.calculateAge = helpers.calculateAge;
    res.locals.formatDate = helpers.formatDate;
    next();
});

const avatarStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public/uploads/avatars');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'avatar-' + uniqueSuffix + ext);
    }
});

const plantStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public/uploads/plants');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'plant-' + uniqueSuffix + ext);
    }
});

const eventStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, 'public/uploads/events');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'event-' + uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Только изображения (jpeg, jpg, png, gif, webp) разрешены'));
    }
};

const uploadAvatar = multer({ 
    storage: avatarStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, 
    fileFilter: fileFilter
});

const uploadPlant = multer({ 
    storage: plantStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, 
    fileFilter: fileFilter
});

const uploadEvent = multer({ 
    storage: eventStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, 
    fileFilter: fileFilter
});

app.use('/', require('./routes/mainRoutes'));
app.use('/auth', require('./routes/authRoutes'));
app.use('/profile', require('./routes/profileRoutes')(uploadAvatar));
app.use('/admin', require('./routes/adminRoutes'));
app.use('/calendar', require('./routes/calendarRoutes')(uploadPlant, uploadEvent)); 
app.use('/gallery', require('./routes/galleryRoutes'));

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Подключение к базе данных установлено');

        const shouldInitDatabase = true;

        if (shouldInitDatabase) {
            await initDatabase();
            console.log('База данных инициализирована');

            const { User, Client, Role } = require('./models');

            const users = await User.findAll({
                include: [
                    { model: Role, attributes: ['name'] },
                    { model: Client, attributes: ['name', 'description', 'avatarPath'] }
                ]
            });

            console.log('Для входа используйте:');
            users.forEach(user => {
                console.log('\n-------------------');
                console.log(`Логин: ${user.login}`);
                console.log(`Пароль: ${user.Role.name === 'Администратор' ? 'admin123' : 'user123'}`);
                console.log(`Роль: ${user.Role.name}`);
                console.log(`Имя: ${user.Client ? user.Client.name : 'Не указано'}`);
            });
        }

        app.listen(PORT, () => {
            console.log(`Сервер запущен на http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Ошибка при запуске сервера:', error);
    }
}

startServer();