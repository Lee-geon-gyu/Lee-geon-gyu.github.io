const portraitSrc = `${import.meta.env.BASE_URL}images/Profile_img.png`;

export function ProfilePortrait() {
  return (
    <img className="profile-portrait" style={{ '--profile-left-step': 0 }} src={portraitSrc}
      alt="이건규 프로필 사진" width="1116" height="1409" loading="lazy" decoding="async" />
  );
}
