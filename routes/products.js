var express = require('express');
var router = express.Router();
let productModel = require('../schemas/products')
let { ConvertTitleToSlug } = require('../utils/titleHandler')
let { getMaxID } = require('../utils/IdHandler')

//getall with query params
router.get('/', async function (req, res, next) {
  try {
    let { title, slug, minPrice, maxPrice, page, limit } = req.query;
    
    // Nếu tìm theo slug (check equal)
    if (slug) {
      let result = await productModel.findOne({ slug: slug, isDeleted: false });
      if (result) {
        return res.send(result);
      } else {
        return res.status(404).send({ message: "Không tìm thấy sản phẩm với slug: " + slug });
      }
    }
    
    // Validate và xử lý page
    page = parseInt(page);
    if (isNaN(page) || page < 1) {
      page = 1; // Giá trị mặc định
    }
    
    // Validate và xử lý limit
    limit = parseInt(limit);
    if (isNaN(limit) || limit < 1) {
      limit = 10; // Giá trị mặc định
    }
    
    // Validate và xử lý minPrice, maxPrice
    minPrice = parseFloat(minPrice);
    maxPrice = parseFloat(maxPrice);
    
    if (isNaN(minPrice) || minPrice < 0) {
      minPrice = 0;
    }
    
    if (isNaN(maxPrice) || maxPrice < 0) {
      maxPrice = Number.MAX_SAFE_INTEGER; // Không giới hạn
    }
    
    // Check maxPrice < minPrice
    if (maxPrice < minPrice) {
      return res.status(400).send({
        message: "Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu"
      });
    }
    
    // Tạo query filter
    let filter = {
      isDeleted: false,
      price: { $gte: minPrice, $lte: maxPrice }
    };
    
    // Thêm điều kiện tìm theo title (chứa chuỗi, không phân biệt hoa thường)
    if (title) {
      filter.title = { $regex: title, $options: 'i' };
    }
    
    // Đếm tổng số sản phẩm
    let total = await productModel.countDocuments(filter);
    
    // Lấy sản phẩm với phân trang
    let products = await productModel.find(filter)
      .skip(limit * (page - 1))
      .limit(limit);
    
    res.send({
      data: products,
      pagination: {
        page: page,
        limit: limit,
        total: total,
        totalPages: Math.ceil(total / limit)
      }
    });
    
  } catch (error) {
    res.status(500).send({
      message: "Lỗi máy chủ: " + error.message
    });
  }
});
//get by ID
router.get('/:id', async function (req, res, next) {
  try {
    let result = await productModel.find({ _id: req.params.id });
    if (result.length > 0) {
      res.send(result)
    } else {
      res.status(404).send({
        message: "Không tìm thấy id"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: "Không tìm thấy id"
    })
  }
});


router.post('/', async function (req, res, next) {
  try {
    // Validate các trường bắt buộc
    const { title, price, description } = req.body;
    
    // Check title không được để trống
    if (!title || title.trim() === '') {
      return res.status(400).send({
        message: "Tiêu đề không được để trống"
      });
    }
    
    // Check description không được để trống
    if (!description || description.trim() === '') {
      return res.status(400).send({
        message: "Mô tả không được để trống"
      });
    }
    
    // Check price phải được cung cấp
    if (price === undefined || price === null || price === '') {
      return res.status(400).send({
        message: "Giá sản phẩm là bắt buộc"
      });
    }
    
    // Check price phải là số và không âm
    if (isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).send({
        message: "Giá sản phẩm phải là số dương"
      });
    }
    
    // Tạo sản phẩm mới
    let newItem = new productModel({
      title: title.trim(),
      slug: ConvertTitleToSlug(title),
      price: Number(price),
      description: description.trim(),
      category: req.body.category
    });
    
    await newItem.save();
    res.status(201).send(newItem);
    
  } catch (error) {
    res.status(500).send({
      message: "Lỗi máy chủ: " + error.message
    });
  }
})
router.put('/:id', async function (req, res, next) {
  let id = req.params.id;
  let updatedItem = await productModel.findByIdAndUpdate(
    id, req.body, {
    new: true
  }
  )
  res.send(updatedItem)

})
router.delete('/:id', async function (req, res, next) {
  let id = req.params.id;
  let updatedItem = await productModel.findByIdAndUpdate(
    id, {
      isDeleted:true
    }, {
    new: true
  }
  )
  res.send(updatedItem)

})

module.exports = router;
