/**
 * 错误处理中间件
 */
function errorHandler(err, req, res, next) {
  console.error('服务器错误:', err);

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: '认证令牌无效'
    });
  }

  // 数据库错误
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(400).json({
      success: false,
      message: '数据冲突，可能是重复记录'
    });
  }

  // 默认错误
  res.status(500).json({
    success: false,
    message: err.message || '服务器内部错误'
  });
}

module.exports = errorHandler;
