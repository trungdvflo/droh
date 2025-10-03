const config = {
    mongoURL: process.env.MONGO_URL || 'mongodb://mobile:123456@192.168.1.238/social_network_oh',
    appDbURl: 'mongodb://mobile:123456@192.168.1.238/OneHealthDB',
    port: process.env.PORT || 8000,
    debug: true,
    image_app_url: 'https://dev-mobile.onehealth.vn',
  use_subdomain : false,
    sub_domains : [
      'https://img1dev-mobile.onehealth.vn',
      'https://img2dev-mobile.onehealth.vn',
      'https://img3dev-mobile.onehealth.vn',
      'https://img4dev-mobile.onehealth.vn',
      'https://img5dev-mobile.onehealth.vn',
      'https://img6dev-mobile.onehealth.vn',
      'https://img7dev-mobile.onehealth.vn',
      'https://img8dev-mobile.onehealth.vn',
      'https://img9dev-mobile.onehealth.vn'
    ],  
    url_server: 'https://dev-mobile.onehealth.vn:8000',
    check_https: true,
    new_media_ip: 'https://dev-mobile.onehealth.vn:8000',
    https_file: {
      key: "/var/key/_.onehealth.vn.key",
      cert: "/var/key/onehealthvn.crt",
  
      ca_bundle: "/var/key/_.onehealth.vn-bundle.crt"
    },
    use_CDN : true,
    Domain_CDN: 'http://cdn-onehealth.cloudstorage.com.vn/images/',
    env: "dev"
  };
  
  export default config;
  