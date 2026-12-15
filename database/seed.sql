-- Gastro Chef: начальные данные.
-- Импортировать ПОСЛЕ schema.sql.

SET NAMES utf8mb4;

USE gastro_chef;

INSERT INTO advantage_categories (id, slug, name) VALUES
  (1, 'ecology', 'Экология и упаковка'),
  (2, 'menu', 'Разнообразие и качество'),
  (3, 'delivery', 'Доставка и сервис');

INSERT INTO advantages (category_id, slug, title, icon, sort_order) VALUES
  (1, 'eco-pack', 'Бережем природу. Эко-тара и приборы', 'assets/images/icons/package.png', 1),
  (2, 'no-repeat', '28 дней без повторения, более 300 блюд!', 'assets/images/icons/dish.png', 2),
  (2, 'free-replace', 'Бесплатно заменяем блюда и ингредиенты.', 'assets/images/icons/free.png', 3),
  (2, 'night-cook', 'Готовим ночью, упаковываем и отправляем Вам!', 'assets/images/icons/night.png', 4),
  (3, 'fast-delivery', 'Ежедневная удобная и бесплатная доставка с 6:00 до 10:00', 'assets/images/icons/delivery.png', 5),
  (3, 'save-time', 'Сохраняем Вашу энергию и до 14 часов в неделю освобождаем от готовки!', 'assets/images/icons/energy.png', 6);