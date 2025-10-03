try {
  var Config = require('../config/config.json');
  var mssql = require('mssql');
  var moment = require('moment');
  var confConnect = {
    user: 'OH_DANGKYKHAM',
    password: 'Oh123456789hO',
    server: '115.78.133.66',
    database: 'OH_DANGKYKHAM',
    stream:true,
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000
    }
  }
  var poolConnect;
  if (Config.connect_mssql) {
    poolConnect = new mssql.ConnectionPool(confConnect, err => {
      console.error(err);
      if (err) return console.log('Connect mssql fail');

      poolConnect.query('select 1+1').then(suc => {
        console.log('Connect MSSQL success!!!!');
      });
    });
  }

// manage a set of pools by name (config will be required to create the pool)
// a pool will be removed when it is closed
async function getPool() {
  if (!poolConnect) {
    const pool = new mssql.ConnectionPool(confConnect)
    const close = pool.close.bind(pool)
    pool.close = (...args) => {
      delete poolConnect
      return close(...args)
    }
    await pool.connect()
    poolConnect = pool
  }
  return poolConnect
}

async function runQuery(query) {
  const pool = await getPool(confConnect)
  return await pool.request().query(query)
}
 

  module.exports = {
    CheckConnectionBeforeQuery: async function(query) {
      try {
        if (!poolConnect) {
          poolConnect = await this.CreatePool();
        }
        return;
      } catch (ex) {
        throw new Error(ex.message);
      }
    },
    QueryBk: async function(query) {
      try {
        if (!poolConnect) poolConnect = await this.CreatePool();

        return await poolConnect.request().query(query);
      } catch (ex) {
        console.error(ex);
        return false;
      }
    },
    Query: async function(query) {
      try {
        return await runQuery(query);
      } catch (ex) {
        console.error(ex);
        return false;
      }
    },
    CreatePool: function() {
      return new Promise((resolve, reject) => {
        if (!Config.connect_mssql) {
          return resolve(true);
        }
        poolConnect = new mssql.ConnectionPool(confConnect, err => {
          if (err) {
            //console.log(err);
            return reject(err);
          }
          resolve(true);
        });
      });
    },
    DatKhamNhiDong: async function(maPhong, maCa, ngayKham, STT) {
      try {
        await this.CheckConnectionBeforeQuery();
        return new Promise((resolve, reject) => {
          const request = poolConnect.request();
          request.input('MaPhong', mssql.VarChar, maPhong);
          request.input('MaCa', mssql.VarChar, maCa);
          request.input('NgayKham', mssql.Date, ngayKham);
          request.input('SoThuTu', mssql.Int, STT);
          return request.execute('Out_DangKyKham_DrOH', (err, result) => {
            if (err) {
              console.error(err);
              return reject(err);
            }

            resolve(result);
          });
        });
      } catch (ex) {
        console.error(ex);
      }
    },
    SearchMaHS: async function(maHoSo, hoTen, phai, ngaySinh, tenMe) {
      try {
        console.log('maHoSo,hoTen,phai,ngaySinh,tenMe', maHoSo, hoTen, phai, ngaySinh, tenMe);
        await this.CheckConnectionBeforeQuery();
        return new Promise((resolve, reject) => {
          const request = poolConnect.request();
          request.input('MaHoSo', mssql.VarChar, maHoSo);
          request.input('HoTen', mssql.VarChar, hoTen);
          request.input('Phai', mssql.VarChar, phai == 'male' ? 0 : 1);
          request.input('NgaySinh', mssql.Date, ngaySinh);
          request.input('TenMe', mssql.VarChar, tenMe);
          return request.execute('Out_ThongTinBenh_DrOH', (err, result) => {
            if (err) {
              console.error(err);
              return reject(err);
            }

            resolve(result);
          });
        });
      } catch (ex) {
        console.error(ex);
        return false;
      }
    },
    FindSTT: async function(phong, ca, ngaySuDung, trangThai) {
      try {
        // ngaySinh format 'YYYY-MM-DD'
        console.log('FindSTT ', phong, ca, ngaySuDung, trangThai);
        return new Promise((resolve, reject) => {
          let strQuery = `select * from tabSTT where Phong = '${phong}' `;
          if (ca) strQuery += ` and Ca = ${ca} `;
          if (trangThai) strQuery += ` and TrangThai = '${trangThai}' `;

          strQuery += `and NgaySuDung = '${ngaySuDung}'`;
          strQuery += ` and STT >= 5`;
          strQuery += `order by STT asc`;

          console.log('strQuery = ', strQuery);
          this.Query(strQuery)
            .then(result => {
              resolve(result);
            })
            .catch(err => {
              reject(err);
            });
        });
      } catch (ex) {
        console.error(ex);
        return false;
      }
    },
    FindKhoa: async function() {
      try {
        return new Promise((resolve, reject) => {
          let strQuery = `select MALOAI, TENLOAI from tabChuyenKhoa `;
          this.Query(strQuery)
            .then(result => {
              resolve(result);
            })
            .catch(err => {
              reject(err);
            });
        });
      } catch (ex) {
        console.error(ex);
        return false;
      }
    },
    UpdateSTTSQL: function(id, trangThai) {
      return new Promise((resolve, reject) => {
        try {
          console.log(' UpdateSTTSQL', id, trangThai);
          let strQuery = `update tabSTT set TrangThai = '${trangThai}' where Ma = ${id}`;
          this.Query(strQuery)
            .then(result => {
              resolve(result);
            })
            .catch(ex => {
              reject(ex);
            });
        } catch (ex) {
          console.error(ex);
          return reject(ex);
        }
      });
    },
    InsertSTT: function(ngay, ca, phong, khoa) {
      return new Promise(async (resolve, reject) => {
        try {
          var STT = 1;
          var limitSTTperShift = 50;
          console.log('ngay, ca, phong, khoa', ngay, ca, phong, khoa);
          for (var i = 5; i <= limitSTTperShift; i++) {
            if (i % 2 > 0) {
              STT = i;
              let strQuery = `insert into dbo.tabSTT (Phong,ThoiGianCapNhat,Ca,TrangThai,NgaySuDung,MaKhoa,STT)values(${phong},'${moment().format(
                'YYYY-MM-DD'
              )}',${ca},'wait_regis','${ngay}','${khoa}',${STT})`;

              console.log(strQuery);

              var result = await this.Query(strQuery);
              console.log(result);
            }
          }

          resolve(true);
        } catch (ex) {
          reject(ex);
        }
      });
    },
    CountSTT: function(from, to, ca, dsPhong, khoa, trangThai) {
      return new Promise((resolve, reject) => {
        try {
          // from =  '01/24/2019' , to = '01/25/2019'
          //dsPhong = ['422','423','424','425']
          console.log('CountSTT ', from, to, ca, dsPhong, khoa, trangThai);
          var strPhong = ``;
          var symbol = '';

          if (dsPhong.length == 0 || !dsPhong) return resolve(false);

          for (var i = 0; i < dsPhong.length; i++) {
            if (i > 0) symbol = ',';
            strPhong += `${symbol}'${dsPhong[i]}'`;
          }

          var strQuery = `select Phong,TrangThai,count(STT) as 'count' from tabSTT where NgaySuDung BETWEEN '${from}' AND  '${to}' and Phong IN (${strPhong})`;
          if (trangThai) strQuery += `and TrangThai = '${trangThai}'`;
          strQuery += ` group by Phong,TrangThai`;

          console.log('strQuery', strQuery);

          this.Query(strQuery)
            .then(result => {
              resolve(result);
            })
            .catch(err => {
              reject(err);
            });
        } catch (ex) {
          console.error(ex);
          reject(err);
        }
      });
    }
  };
} catch (ex) {
  console.error(ex);
}
