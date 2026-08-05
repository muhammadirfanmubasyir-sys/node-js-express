const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [100, 'Product name must be at most 100 characters']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description must be at most 500 characters']
    },
    category: {
      type: String,
      default: 'General',
      maxlength: [50, 'Category must be at most 50 characters']
    },
    inStock: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ category: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
