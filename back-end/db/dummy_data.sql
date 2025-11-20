USE employee_management_v1;

-- USERS: 2 Admins/HR + 20 Staff
INSERT INTO users (id, name, email, password, role, total_leaves) VALUES
(1, 'Alice HR', 'alice.hr@example.com', '1234', 'HR', 20),
(2, 'Bob Admin', 'bob.admin@example.com', '1234', 'admin', 20),
(3, 'User 3', 'user3@example.com', '1234', 'staff', 12),
(4, 'User 4', 'user4@example.com', '1234', 'staff', 10),
(5, 'User 5', 'user5@example.com', '1234', 'staff', 10),
(6, 'User 6', 'user6@example.com', '1234', 'staff', 15),
(7, 'User 7', 'user7@example.com', '1234', 'staff', 14),
(8, 'User 8', 'user8@example.com', '1234', 'staff', 13),
(9, 'User 9', 'user9@example.com', '1234', 'staff', 12),
(10, 'User 10', 'user10@example.com', '1234', 'staff', 12),
(11, 'User 11', 'user11@example.com', '1234', 'staff', 14),
(12, 'User 12', 'user12@example.com', '1234', 'staff', 10),
(13, 'User 13', 'user13@example.com', '1234', 'staff', 10),
(14, 'User 14', 'user14@example.com', '1234', 'staff', 15),
(15, 'User 15', 'user15@example.com', '1234', 'staff', 12),
(16, 'User 16', 'user16@example.com', '1234', 'staff', 13),
(17, 'User 17', 'user17@example.com', '1234', 'staff', 12),
(18, 'User 18', 'user18@example.com', '1234', 'staff', 11),
(19, 'User 19', 'user19@example.com', '1234', 'staff', 14),
(20, 'User 20', 'user20@example.com', '1234', 'staff', 13),
(21, 'User 21', 'user21@example.com', '1234', 'staff', 13),
(22, 'User 22', 'user22@example.com', '1234', 'staff', 11);

-- LOCATIONS
INSERT INTO locations (id, name, latitude, longitude, radius_m) VALUES
(1, 'HQ Office', 3.139, 101.6869, 100),
(2, 'Remote Site A', 3.152, 101.7035, 150);

-- ATTENDANCE for July 1st and 2nd
INSERT INTO attendance (user_id, clock_in, clock_out, location_id) VALUES
-- 20 records for July 1
(3, '2025-07-01 08:50', '2025-07-01 17:01', 1),
(4, '2025-07-01 08:53', '2025-07-01 17:10', 1),
(5, '2025-07-01 08:58', '2025-07-01 17:03', 1),
(6, '2025-07-01 08:55', '2025-07-01 17:02', 2),
(7, '2025-07-01 09:01', '2025-07-01 17:15', 2),
(8, '2025-07-01 08:45', '2025-07-01 17:00', 1),
(9, '2025-07-01 08:49', '2025-07-01 17:20', 1),
(10, '2025-07-01 08:50', '2025-07-01 17:00', 2),
(11, '2025-07-01 09:00', '2025-07-01 17:30', 1),
(12, '2025-07-01 08:55', '2025-07-01 17:05', 1),
(13, '2025-07-01 09:10', '2025-07-01 17:10', 1),
(14, '2025-07-01 08:40', '2025-07-01 17:00', 1),
(15, '2025-07-01 08:59', '2025-07-01 17:01', 1),
(16, '2025-07-01 08:47', '2025-07-01 17:20', 2),
(17, '2025-07-01 08:52', '2025-07-01 17:03', 2),
(18, '2025-07-01 09:00', '2025-07-01 17:00', 1),
(19, '2025-07-01 08:55', '2025-07-01 17:10', 2),
(20, '2025-07-01 09:03', '2025-07-01 17:15', 2),
(21, '2025-07-01 08:50', '2025-07-01 17:00', 1),
(22, '2025-07-01 08:48', '2025-07-01 17:05', 1),

-- 10 records for July 2
(3, '2025-07-02 08:51', '2025-07-02 17:01', 1),
(4, '2025-07-02 08:53', '2025-07-02 17:12', 1),
(5, '2025-07-02 09:05', '2025-07-02 17:03', 2),
(6, '2025-07-02 09:00', '2025-07-02 17:15', 1),
(7, '2025-07-02 08:57', '2025-07-02 17:00', 2),
(8, '2025-07-02 09:03', '2025-07-02 17:05', 1),
(9, '2025-07-02 08:56', '2025-07-02 17:01', 1),
(10, '2025-07-02 09:00', '2025-07-02 17:00', 2),
(11, '2025-07-02 09:02', '2025-07-02 17:10', 2),
(12, '2025-07-02 09:01', '2025-07-02 17:10', 1);

-- LEAVES
INSERT INTO leaves (user_id, leave_type, start_date, end_date, status, reason) VALUES
(13, 'AL', '2025-07-03', '2025-07-03', 'approved', 'Annual Leave'),
(14, 'MC', '2025-07-04', '2025-07-05', 'applied', 'Fever & flu'),
(15, 'EL', '2025-07-06', '2025-07-06', 'approved', 'Emergency home matter'),
(16, 'AL', '2025-07-07', '2025-07-07', 'rejected', 'Personal time off'),
(17, 'MC', '2025-07-08', '2025-07-08', 'approved', 'Medical checkup'),
(18, 'AL', '2025-07-10', '2025-07-10', 'approved', 'Wedding leave');

-- PERFORMANCE
INSERT INTO employee_performance (user_id, evaluated_by, evaluation_month, score, comments) VALUES
(3, 1, '2025-07-01', 9, 'Excellent work ethic and punctual'),
(4, 2, '2025-07-01', 8, 'Consistent and reliable'),
(5, 1, '2025-07-01', 7, 'Good overall performance'),
(6, 2, '2025-07-01', 6, 'Satisfactory, needs improvement in punctuality'),
(7, 1, '2025-07-01', 9, 'Exceeds expectations'),
(8, 2, '2025-07-01', 8, 'Great communication'),
(9, 1, '2025-07-01', 7, 'Team player'),
(10, 2, '2025-07-01', 6, 'Missed a few days'),
(11, 1, '2025-07-01', 9, 'Proactive and committed'),
(12, 2, '2025-07-01', 7, 'Consistent'),
(13, 1, '2025-07-01', 8, 'Positive attitude'),
(14, 2, '2025-07-01', 7, 'Reliable'),
(15, 1, '2025-07-01', 8, 'Solid performance'),
(16, 2, '2025-07-01', 6, 'Can improve in deadlines'),
(17, 1, '2025-07-01', 9, 'Quick learner'),
(18, 2, '2025-07-01', 7, 'Meets expectations'),
(19, 1, '2025-07-01', 8, 'Hard working'),
(20, 2, '2025-07-01', 7, 'Good team player'),
(21, 1, '2025-07-01', 6, 'Late submissions occasionally'),
(22, 2, '2025-07-01', 8, 'Dependable staff');
