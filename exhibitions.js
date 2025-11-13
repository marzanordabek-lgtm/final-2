let exhibitions = [];

function renderTable() {
    const tbody = $('#exhibitionTable tbody');
    tbody.empty();
    exhibitions.forEach((ex, i) => {
        tbody.append(`
            <tr>
                <td>${ex.title}</td>
                <td>${ex.artist}</td>
                <td>${ex.date}</td>
                <td>
                    <button class="btn btn-sm btn-warning edit" data-i="${i}">Edit</button>
                    <button class="btn btn-sm btn-danger delete" data-i="${i}">Delete</button>
                </td>
            </tr>
        `);
    });
}

$(document).ready(function() {
    exhibitions = JSON.parse(localStorage.getItem('exhibitions') || '[]');
    renderTable();
    
    $('#addExhibitionForm').submit(function(e) {
        e.preventDefault();
        const ex = {
            title: $('#exTitle').val().trim(),
            artist: $('#exArtist').val().trim(),
            date: $('#exDate').val()
        };
        exhibitions.push(ex);
        localStorage.setItem('exhibitions', JSON.stringify(exhibitions));
        renderTable();
        $('#addModal').modal('hide');
        this.reset();
    });
    $(document).on('click', '.delete', function() {
        const i = $(this).data('i');
        exhibitions.splice(i, 1);
        localStorage.setItem('exhibitions', JSON.stringify(exhibitions));
        renderTable();
    });

    $(document).on('click', '.edit', function() {
        const i = $(this).data('i');
        const ex = exhibitions[i];
        const newTitle = prompt('Edit Title:', ex.title);
        const newArtist = prompt('Edit Artist:', ex.artist);
        const newDate = prompt('Edit Date (YYYY-MM-DD):', ex.date);
        if (newTitle && newArtist && newDate) {
            exhibitions[i] = { title: newTitle, artist: newArtist, date: newDate };
            localStorage.setItem('exhibitions', JSON.stringify(exhibitions));
            renderTable();
        }
    });
    $('table').hide().fadeIn(700);
});