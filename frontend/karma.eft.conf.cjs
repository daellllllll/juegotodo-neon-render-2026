module.exports = function (config) {
  require('./karma.conf.cjs')(config, 'src/test/pages/{AccesoPanel,Contacto,RegistroAdmin}.spec.jsx', true);
};
