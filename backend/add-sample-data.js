const mysql = require('mysql2/promise');
require('dotenv').config();

console.log('📊 Adding sample attendance data...\n');

async function addSampleData() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'smart_attendance_system'
    });

    console.log('✅ Connected to database');

    // First, let's check what teachers and subjects we have
    const [teachers] = await connection.execute('SELECT * FROM teachers LIMIT 5');
    const [subjects] = await connection.execute('SELECT * FROM subjects LIMIT 10');
    const [students] = await connection.execute('SELECT * FROM students LIMIT 5');

    console.log(`👨‍🏫 Found ${teachers.length} teachers`);
    console.log(`📚 Found ${subjects.length} subjects`);
    console.log(`👨‍🎓 Found ${students.length} students`);

    if (teachers.length === 0 || subjects.length === 0 || students.length === 0) {
      console.log('❌ No teachers, subjects, or students found. Please run the database setup first.');
      await connection.end();
      return;
    }

    // Create some QR sessions for the past few days
    console.log('📱 Creating sample QR sessions...');
    
    const qrSessions = [];
    for (let i = 0; i < 10; i++) {
      const teacher = teachers[Math.floor(Math.random() * teachers.length)];
      const subject = subjects[Math.floor(Math.random() * subjects.length)];
      const daysAgo = Math.floor(Math.random() * 7); // Last 7 days
      const sessionDate = new Date();
      sessionDate.setDate(sessionDate.getDate() - daysAgo);
      sessionDate.setHours(9 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60), 0, 0);
      
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const expiresAt = new Date(sessionDate.getTime() + 10 * 60 * 1000); // 10 minutes later
      
      try {
        const [result] = await connection.execute(`
          INSERT INTO qr_sessions (session_id, teacher_id, subject_id, latitude, longitude, expires_at, is_active, created_at)
          VALUES (?, ?, ?, ?, ?, ?, FALSE, ?)
        `, [
          sessionId,
          teacher.id,
          subject.id,
          28.6139 + (Math.random() - 0.5) * 0.01, // Delhi coordinates with small variation
          77.2090 + (Math.random() - 0.5) * 0.01,
          expiresAt,
          sessionDate
        ]);
        
        qrSessions.push({
          id: result.insertId,
          sessionId,
          teacherId: teacher.id,
          subjectId: subject.id,
          createdAt: sessionDate
        });
      } catch (error) {
        console.log(`⚠️  Skipping duplicate session: ${error.message}`);
      }
    }

    console.log(`✅ Created ${qrSessions.length} QR sessions`);

    // Create attendance records for these sessions
    console.log('📝 Creating sample attendance records...');
    
    let attendanceCount = 0;
    for (const session of qrSessions) {
      // Randomly select 2-4 students to attend each session
      const attendingStudents = students
        .sort(() => 0.5 - Math.random())
        .slice(0, 2 + Math.floor(Math.random() * 3));
      
      for (const student of attendingStudents) {
        const attendanceTime = new Date(session.createdAt.getTime() + Math.random() * 10 * 60 * 1000);
        const distance = 5 + Math.random() * 15; // 5-20 meters
        
        try {
          await connection.execute(`
            INSERT INTO attendance (student_id, teacher_id, subject_id, qr_session_id, marked_at, student_latitude, student_longitude, distance_from_teacher, is_valid)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)
          `, [
            student.id,
            session.teacherId,
            session.subjectId,
            session.id,
            attendanceTime,
            28.6139 + (Math.random() - 0.5) * 0.001, // Close to teacher location
            77.2090 + (Math.random() - 0.5) * 0.001,
            distance
          ]);
          attendanceCount++;
        } catch (error) {
          console.log(`⚠️  Skipping duplicate attendance: ${error.message}`);
        }
      }
    }

    console.log(`✅ Created ${attendanceCount} attendance records`);

    // Show summary
    const [attendanceSummary] = await connection.execute(`
      SELECT 
        COUNT(*) as total_records,
        COUNT(DISTINCT student_id) as unique_students,
        COUNT(DISTINCT subject_id) as subjects_with_attendance,
        COUNT(DISTINCT teacher_id) as teachers_with_sessions
      FROM attendance
    `);

    const [sessionSummary] = await connection.execute(`
      SELECT 
        COUNT(*) as total_sessions,
        COUNT(DISTINCT teacher_id) as teachers_with_sessions,
        COUNT(DISTINCT subject_id) as subjects_with_sessions
      FROM qr_sessions
    `);

    console.log('\n📊 Database Summary:');
    console.log('Attendance Records:', attendanceSummary[0]);
    console.log('QR Sessions:', sessionSummary[0]);

    await connection.end();
    console.log('\n✅ Sample data added successfully!');
    console.log('🎯 You can now test the attendance reports in the app');

  } catch (error) {
    console.error('❌ Error adding sample data:', error);
  }
}

addSampleData();