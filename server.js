// Section almashtirish (Menyular o'rtasida o'tish)
function showSection(id) {
    document.querySelectorAll('main > section').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    loadAllData();
}

// Backend bilan ma'lumot almashtirish va ekranlarni yangilash
async function loadAllData() {
    try {
        const res = await fetch('/api/all-data');
        const data = await res.json();

        // 1. Boshqaruv paneli (Dashboard) statistikalarini yangilash
        document.getElementById('statTeachers').innerText = data.teachers.length;
        document.getElementById('statStudents').innerText = data.students.length;
        
        // Unikal sinflar ro'yxatini shakllantirish
        const uniqueClasses = [...new Set([
            ...data.teachers.map(t => t.class),
            ...data.students.map(s => s.class)
        ])].filter(Boolean);
        
        document.getElementById('statClasses').innerText = uniqueClasses.length > 0 ? uniqueClasses.join(', ') : "Mavjud emas";

        // 2. O'qituvchilar jadvalining pastiga yangilarini qo'shish
        document.getElementById('teacherTableBody').innerHTML = data.teachers.map(t => 
            `<tr class="hover:bg-gray-50"><td class="p-3 border-b">${t.name}</td><td class="p-3 border-b">${t.subject}</td><td class="p-3 border-b">${t.class}</td></tr>`
        ).join('');

        // 3. O'quvchilar jadvalining pastiga yangilarini qo'shish
        document.getElementById('studentTableBody').innerHTML = data.students.map(s => 
            `<tr class="hover:bg-gray-50"><td class="p-3 border-b font-bold text-blue-600">${s.id}</td><td class="p-3 border-b">${s.name}</td><td class="p-3 border-b">${s.class}</td></tr>`
        ).join('');

        // 4. Baholash Jurnali jadvalining pastiga yangi baholarni qo'shish
        document.getElementById('journalTableBody').innerHTML = data.grades.map(g => 
            `<tr class="hover:bg-gray-50"><td class="p-3 border-b font-bold">${g.student_id}</td><td class="p-3 border-b">${g.subject}</td><td class="p-3 border-b font-bold text-green-600">${g.grade}</td><td class="p-3 border-b text-sm text-gray-500">${g.date}</td></tr>`
        ).join('');

        // 5. Dars Jadvali jadvalining pastiga yangilarini qo'shish
        document.getElementById('scheduleTableBody').innerHTML = data.schedules.map(sc => 
            `<tr class="hover:bg-gray-50"><td class="p-3 border-b font-bold">${sc.class}</td><td class="p-3 border-b">${sc.day}</td><td class="p-3 border-b">${sc.subjects}</td></tr>`
        ).join('');

    } catch (error) {
        console.error("Ma'lumotlarni yuklashda xatolik yuz berdi:", error);
    }
}

// O'QITUVCHI QO'SHISH
document.getElementById('teacherForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('tName').value;
    const subject = document.getElementById('tSubject').value;
    const className = document.getElementById('tClass').value;

    const res = await fetch('/api/teachers', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name, subject, class: className })
    });

    if (res.ok) {
        e.target.reset();
        await loadAllData(); // Jadval tagiga zudlik bilan qo'shadi va dashboardni yangilaydi
    }
});

// O'QUVCHI QO'SHISH
document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('sName').value;
    const className = document.getElementById('sClass').value;

    const res = await fetch('/api/students', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name, class: className })
    });

    if (res.ok) {
        e.target.reset();
        await loadAllData();
    }
});

// BAHO QO'YISH
document.getElementById('journalForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const student_id = document.getElementById('jStudentId').value;
    const subject = document.getElementById('jSubject').value;
    const grade = document.getElementById('jGrade').value;

    const res = await fetch('/api/grades', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ student_id, subject, grade })
    });

    if (res.ok) {
        e.target.reset();
        await loadAllData();
    }
});

// DARS JADVALI QO'SHISH
document.getElementById('scheduleForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const className = document.getElementById('scClass').value;
    const day = document.getElementById('scDay').value;
    const subjects = document.getElementById('scSubject').value;

    const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ class: className, day, subjects })
    });

    if (res.ok) {
        e.target.reset();
        await loadAllData();
    }
});

// Sayt birinchi marta ochilganda barcha ma'lumotlarni yuklash
loadAllData();