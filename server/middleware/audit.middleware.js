const AuditLog = require('../models/AuditLog.model');

const auditLog = (action, targetType, getTargetInfo) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);

    res.json = async function (data) {
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        try {
          const targetInfo = getTargetInfo ? getTargetInfo(req, data) : {};
          await AuditLog.create({
            actorId: req.user._id,
            actorName: req.user.name,
            actorRole: req.user.role,
            action,
            targetType,
            targetId: targetInfo.targetId || req.params.id || null,
            targetLabel: targetInfo.targetLabel || '',
            previousValue: targetInfo.previousValue || null,
            newValue: targetInfo.newValue || null,
            ipAddress: req.ip || 'unknown',
            userAgent: req.headers['user-agent'] || '',
          });
        } catch (logErr) {
          console.error('Audit log error:', logErr.message);
        }
      }
      return originalJson(data);
    };

    next();
  };
};

module.exports = { auditLog };