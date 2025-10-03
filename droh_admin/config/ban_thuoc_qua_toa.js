let hisConfig = {
  queryURL: 'https://dev-api.onehealth.vn',
  headers: {
    'X-OH-TOKEN': 'WcNKg2TVBEf0693URAx11DesBUw9xzZVLgv',
    Authorization: 'Basic ZGV2OmNudHQyMDIw'
  }
};
if (process.env.ENV === 'production') {
  hisConfig = {
    queryURL: 'https://api.onehealth.vn',
    headers: {
      'X-OH-TOKEN': 'WcNKg2TVBEf0693URAx11DesBUw9xzZVLgv',
      Authorization: 'Basic ZGV2OmNudHQyMDIw'
    }
  };
}

module.exports = hisConfig;
