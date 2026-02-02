module.exports = {
    ConvertTitleToSlug: function (title) {
        if (!title) return '';
        
        let result = title.toLowerCase();
        
        // Chuyển đổi ký tự có dấu tiếng Việt thành không dấu
        result = result
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Bỏ dấu
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D');
        
        // Thay thế các ký tự đặc biệt bằng dấu gạch ngang
        result = result
            .replace(/[^a-z0-9\s-]/g, '') // Xóa ký tự đặc biệt
            .replace(/\s+/g, '-')          // Thay khoảng trắng bằng -
            .replace(/-+/g, '-')           // Xóa các dấu - liên tiếp
            .replace(/^-+|-+$/g, '');      // Xóa dấu - ở đầu và cuối
        
        return result;
    }
}
