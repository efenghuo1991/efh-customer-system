const fs = require('fs');
const rawData = require('./static/data.json');

function convertData(data) {
  const result = [];
  
  // 处理省级
  for (const [provinceCode, provinceName] of Object.entries(data['86'])) {
    const province = {
      value: provinceCode,
      text: provinceName,
      children: []
    };
    
    // 处理市级
    if (data[provinceCode]) {
      for (const [cityCode, cityName] of Object.entries(data[provinceCode])) {
        const city = {
          value: cityCode,
          text: cityName,
          children: []
        };
        
        // 处理区县级
        if (data[cityCode]) {
          for (const [areaCode, areaName] of Object.entries(data[cityCode])) {
            city.children.push({
              value: areaCode,
              text: areaName
            });
          }
        }
        
        province.children.push(city);
      }
    }
    
    result.push(province);
  }
  
  return result;
}

const convertedData = convertData(rawData);
fs.writeFileSync('./static/areaData.json', JSON.stringify(convertedData, null, 2));
console.log('转换完成，已保存为areaData.json');