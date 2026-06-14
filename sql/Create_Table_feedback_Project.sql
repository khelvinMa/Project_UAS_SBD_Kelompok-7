USE martabak_yapora;
CREATE TABLE feedback (
    feedback_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(255) NOT NULL,
    feedback_type ENUM('Suggestion','Complaint','Praise') NOT NULL,
    text_area VARCHAR(255),
    FOREIGN KEY (user_id)
    REFERENCES users(user_id)
);