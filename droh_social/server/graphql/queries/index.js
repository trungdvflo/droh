import Profile from './profile_social';
import Notification from './notification';
import Post from './post';
import Activity from './activity'; 
import Media from './media';
import AppProfile from './app_profile'
import Firebase from './firebase'
import Comment  from './comment'
import Report from './report';
import Block from './block'
export default{
    ...Profile,
    ...Notification,
    ...Post,    
    ...Activity,
    ...Media,
    ...AppProfile,
    ...Firebase,
    ...Comment,
    ...Report,
    ...Block
}