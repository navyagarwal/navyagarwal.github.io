const galleryItems = [
  { type: 'paintings', title: 'Wildflowers in Oils', metadata: 'December 2024, Oils on A3 Canvas sheet', description: "This painting was started when dandelions was still trending on social media, a huge part of it was painted with that song in the background. It was supposed to be an introduction to oils, basic ass piece that I couldn't care less about. BUT it's taken 6 plus sittings over a span of 2 years to complete (I just lost patience to add more details), yikes. In my defense each layer of oil paint does take almost a week to dry out completely, by which time I've already forgotten about the painting's existence till a random saturday months later. Also oils are just fucking hard. In conclusion, more respect to the old masters, 13-layers-of-acrylic-paint-in-one-hour navya could never.", imageUrl: 'assets/gallery-paintings/wildflowers-in-oils.jpg' },
  { type: 'paintings', title: 'Sunset at Anjuna Beach', metadata: 'February 2024, Soft Pastels on a Canvas board', description: 'This painting was created as a gift to a very good friend. It is an ode to a beautiful sunset we witnessed while parasailing over the swelling waves of the Arabian Sea at Anjuna beach, Goa, India; during which none of us had our phones on us and consequently no pictures were captured. So this is a keep-sake rendition of that evening which forms a core memory for us.', imageUrl: 'assets/gallery-paintings/anjuna-beach-soft-pastels.jpg' },
  { type: 'paintings', title: 'Van Gogh Inspired Sunflower Field', metadata: 'March 2026, Acrylics on Canvas sheet (aspect ratio ~4:3 as the original starry night painting)', description: 'I like to think that I find beauty and meaning in every artist\'s work; and yet I am unexplainably biased towards the works of Van Gogh: maybe it\'s the colours, the swirrling brush strokes or the knowledge that this work comes from a life lived in anonymity and a lot of pain. It is said that Van Gogh could paint because his brother, Theo, made it possible. He stood by Vincent through years of obscurity, paid his bills, and made it possible for him to keep creating when the world gave him little reason to believe in himself. Makes me wonder how many dreams survive only because someone, somewhere, chooses to keep believing.', imageUrl: 'assets/gallery-paintings/vangogh-inspired.jpg' },
  { type: 'paintings', title: 'Beach Sunset in Soft Pastels', metadata: 'October 2025, Soft Pastels on a tiny Canvas board', description: 'A generic beach sunset painted in an empty hour-long slot between two meetings.', imageUrl: 'assets/gallery-paintings/beach-sunset-in-softpastels.jpg' },
  { type: 'paintings', title: 'Beyond', metadata: 'October 2021, Mixed Media on 300GSM A3 sheet',  description: 'This painting was inspired by some goldfish painting I saw on Pinterest and got obsessed with. So the rest of the painting was essentially made to house those goldfish, LOL. Over time, I started seeing the painting differently. The goldfish inside the glass bowl began to feel like the thoughts inside our own heads, swirling around in familiar circles. Outside of it sits an ocean, chaotic and alive, full of things far stranger and bigger than we can fully comprehend. Perhaps there is always more beyond the limits of our own thinking.', imageUrl: 'assets/gallery-paintings/beyond.jpg' },
  { type: 'paintings', title: 'Mother', metadata: 'Acrylics on A3 Canvas sheet', description: 'This is a painting inspired by Frida Kahlo\'s \"The Love Embrace of the Universe\". I have always found the colours and themes in Frida\'s paintings very grim - beautiful, but rooted in emotions and experiences I can empathize with, but not relate to. So here is my very cheerful (albeit much shallower in symbolism) adaptation of her work.', imageUrl: 'assets/gallery-paintings/mother.jpg' },
  { type: 'paintings', title: 'Dreams', metadata: 'Acrylics on A3 Canvas sheet', description: 'The artistic inspiration behind this piece came from the floating lanterns of my all-time favourite comfort movie, Tangled. The core idea here is about dreams, and the strange contradiction they carry. Our own dreams feel deeply personal, almost world-defining. Yet every person on this planet carries dreams of their own, millions of them overlapping, colliding, and sometimes impossible to coexist with one another. Somehow, we continue to hold onto them anyway.', imageUrl: 'assets/gallery-paintings/dreams.jpg' }, 
  { type: 'me', title: 'Surfing in Varkala', metadata: 'February 2026', description: 'I had always maintained that I was not a solo travelling kinda person, that I just wouldn\'t be able to enjoy all by myself. And yet, I loved this five or so days long trip to Varkala - surfing, kayaking in the beautiful Kerala backwaters, and seaside raves with absolute strangers - reminds me to keep challenging my own opinions every now and then!', imageUrl: 'assets/gallery-me/varkala.jpg' },
  { type: 'me', title: 'My first speaker poster', metadata: 'August 2024', description: 'I presented my first conference talk at PyDelhi.', imageUrl: 'assets/gallery-me/pydelhi.jpg' },
  { type: 'me', title: 'Contributing to Open Source scientific Python ecosystem', metadata: 'July 2024', description: 'This is a picture from Outreachy\'s 1000 intern celebration.', imageUrl: 'assets/gallery-me/outreachy.jpg' },
  { type: 'me', title: 'My engg degree woohoo', metadata: 'May 2025', description: 'Graduated from IGDTUW with a good-ish 9.23 GPA.', imageUrl: 'assets/gallery-me/igdtuw.jpg' },
  { type: 'me', metadata: 'November 2020', title: 'GenSec at the Intl fest at FASN', description: '', imageUrl: 'assets/gallery-me/fasn.jpg' },
  { type: 'me', title: 'Working at Motorq', description: '', imageUrl: 'assets/gallery-me/motorq.JPG' },
  { type: 'me', title: 'Cycling around Delhi', description: 'It\'s sort of become a tradition to go cycling around every new city we visit.', imageUrl: 'assets/gallery-me/cycling.jpg' },
];
const blogPosts = [
  { id: '1', title: 'First Blog Post Title', date: 'March 15, 2024', excerpt: 'A short excerpt or introduction to what this post is about. Something interesting that makes people want to read more.', body: 'A short excerpt or introduction to what this post is about. Something interesting that makes people want to read more. This is the full post body in static mode.' },
  { id: '2', title: 'Another Interesting Post', date: 'February 28, 2024', excerpt: 'More thoughts on something. Could be technical, creative, or personal. Whatever you want to share.', body: 'More thoughts on something. Could be technical, creative, or personal. Whatever you want to share. This is the full post body in static mode.' },
  { id: '3', title: 'Thoughts on Something', date: 'January 10, 2024', excerpt: 'Writing about experiences, learnings, or just random musings.', body: 'Writing about experiences, learnings, or just random musings. This is the full post body in static mode.' }
];
const timelineItems = [
  { date: 'May 2025', event: 'started as a full time software engineer', place: 'Motorq' },
  { date: 'May 2025', event: 'finished my b.tech. major project and graduated with a 9.23 GPA woohoo' },
  { date: 'Jan 2025', event: 'joined as a research assistant', place: 'MISN Lab, IIT Delhi' },
  { date: 'Aug 2024', event: 'received full-time offer based on performance and continued working as a co-op intern', place: 'Motorq' },
  { date: 'May 2024', event: 'started as a software engineering summer intern', place: 'Motorq' },
  { date: 'May 2024', event: 'joined as a research assistant', place: 'FSIL Lab, Georgia Tech' },
  { date: 'Jan 2024', event: 'started as an ML engineering intern', place: 'Corteva Agriscience' },
  { date: 'May 2023', event: 'funded by the Software Freedom Conservancy, as part of the Outreachy program to work on OSS', place: 'NetworkX' },
  { date: 'Dec 2022', event: 'published my first research paper!' },
  { date: 'Jan 2022', event: 'joined as a CS engg undergrad', place: 'IGDTUW' }
];
const projectItems = [
  { id: '1', title: 'Project One', year: '2024', description: 'Built a thing that does something interesting. Learned about X, Y, and Z in the process.', imageUrl: '', link: '' },
  { id: '2', title: 'Project Two', year: '2023', description: 'Created something cool with friends. It was challenging but rewarding.', imageUrl: '', link: '' },
  { id: '3', title: 'Project Three', year: '2023', description: 'Experimented with new technology and made something fun.', imageUrl: '', link: '' },
  { id: '4', title: 'Project Four (sample)', year: '2025', description: 'This sample project shows how flexible this modal can be: you can keep it short, write a longer narrative, add an image preview, and include an external link. Useful when each project has a different mix of assets and context.', imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1280', link: 'https://github.com/' }
];

const grid = document.getElementById('gallery-grid');
const blogList = document.getElementById('blog-list');
const blogPostTitle = document.getElementById('blog-post-title');
const blogPostMeta = document.getElementById('blog-post-meta');
const blogPostBody = document.getElementById('blog-post-body');
const timelineList = document.getElementById('timeline-list');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCaption = document.getElementById('lightbox-caption');
const closeLightboxBtn = document.getElementById('lightbox-close');
const projectModal = document.getElementById('project-modal');
const closeProjectModalBtn = document.getElementById('project-modal-close');
const projectModalImage = document.getElementById('project-modal-image');
const projectModalTitle = document.getElementById('project-modal-title');
const projectModalYear = document.getElementById('project-modal-year');
const projectModalDescription = document.getElementById('project-modal-description');
const projectModalLinkWrap = document.getElementById('project-modal-link-wrap');
const projectModalLink = document.getElementById('project-modal-link');
const friendsSubscribeForm = document.getElementById('friends-subscribe-form');
const friendsSubscribeStatus = document.getElementById('friends-subscribe-status');
const BREVO_HOSTED_FORM_URL = window.BREVO_HOSTED_FORM_URL || '';

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
}
function closeProjectModal() {
  if (!projectModal) return;
  projectModal.hidden = true;
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderLightboxCaption(title, metadata, description) {
  if (!lightboxCaption) return;
  lightboxCaption.innerHTML = '';

  const titleEl = document.createElement('p');
  titleEl.className = 'lightbox-caption-title';
  titleEl.textContent = title || '';
  lightboxCaption.appendChild(titleEl);

  if (metadata) {
    const metadataEl = document.createElement('p');
    metadataEl.className = 'lightbox-caption-metadata';
    metadataEl.textContent = metadata;
    lightboxCaption.appendChild(metadataEl);
  }

  if (description) {
    const descriptionEl = document.createElement('p');
    descriptionEl.className = 'lightbox-caption-description';
    descriptionEl.textContent = description;
    lightboxCaption.appendChild(descriptionEl);
  }
}

function renderGallery(filter) {
  const items = galleryItems.filter((item) => item.type === filter);
  grid.innerHTML = items
    .map((item) => `<div class="gallery-card"><img src="${escapeHtmlAttr(item.imageUrl)}" alt="${escapeHtmlAttr(item.title)}" data-title="${escapeHtmlAttr(item.title)}" data-metadata="${escapeHtmlAttr(item.metadata || '')}" data-description="${escapeHtmlAttr(item.description || '')}" /></div>`)
    .join('');
}

function setActiveFilter(filter) {
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderGallery(filter);
}

function renderBlogList() {
  if (!blogList) return;
  blogList.innerHTML = blogPosts.map((post) => `
    <article>
      <a href="#/blog/${post.id}">
        <h2>${post.title}</h2>
        <p class="muted">${post.date}</p>
        <p>${post.excerpt}</p>
      </a>
    </article>
  `).join('');
}

function renderTimeline() {
  if (!timelineList) return;
  timelineList.innerHTML = timelineItems.map((item) => {
    const placeText = item.place ? ` <span class="primary">@${item.place}</span>` : '';
    return `<p><span class="muted">${item.date}</span> <span class="dot"></span> <span class="timeline-content">${item.event}${placeText}</span></p>`;
  }).join('');
}

function getRoute() {
  const hash = window.location.hash || '#/';
  return hash.replace(/^#/, '') || '/';
}

function renderRoute() {
  const route = getRoute();
  const isBlogPost = route.startsWith('/blog/');
  const viewKey = isBlogPost ? '/blog-post' : route;
  document.querySelectorAll('.view').forEach((view) => {
    view.hidden = view.dataset.view !== viewKey;
  });
  document.querySelectorAll('[data-route-link]').forEach((link) => {
    const linkRoute = link.dataset.routeLink;
    const active = route === linkRoute || (isBlogPost && linkRoute === '/blog');
    link.classList.toggle('active', active);
  });

  if (isBlogPost) {
    const postId = route.split('/')[2];
    const post = blogPosts.find((item) => item.id === postId);
    if (post && blogPostTitle && blogPostMeta && blogPostBody) {
      blogPostTitle.textContent = post.title;
      blogPostMeta.textContent = post.date;
      blogPostBody.textContent = post.body;
    }
  }
}

async function handleFriendsSubscribe(event) {
  event.preventDefault();
  if (!friendsSubscribeForm || !friendsSubscribeStatus) return;

  const submitButton = friendsSubscribeForm.querySelector('button[type="submit"]');
  const formData = new FormData(friendsSubscribeForm);
  const email = String(formData.get('email') || '').trim();

  if (!email) {
    friendsSubscribeStatus.textContent = 'drop your email first :)';
    return;
  }
  if (!BREVO_HOSTED_FORM_URL) {
    friendsSubscribeStatus.textContent = 'setup glitch: subscription link is missing.';
    return;
  }

  friendsSubscribeStatus.textContent = 'one sec, doing a quick vibe check...';
  if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

  try {
    const bridgeForm = document.createElement('form');
    bridgeForm.method = 'POST';
    bridgeForm.action = BREVO_HOSTED_FORM_URL;
    bridgeForm.target = 'brevo-submit-frame';
    bridgeForm.style.display = 'none';

    appendHiddenField(bridgeForm, 'EMAIL', email);
    appendHiddenField(bridgeForm, 'FRIEND_UPDATES', 'all');
    appendHiddenField(bridgeForm, 'locale', 'en');
    appendHiddenField(bridgeForm, 'email_address_check', '');

    document.body.appendChild(bridgeForm);
    bridgeForm.submit();
    friendsSubscribeStatus.textContent = 'you’re almost in. check your inbox and tap confirm.';
    friendsSubscribeForm.reset();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'ugh, that glitched. try once more?';
    friendsSubscribeStatus.textContent = message;
  } finally {
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
  }
}

function appendHiddenField(form, name, value) {
  const input = document.createElement('input');
  input.type = 'hidden';
  input.name = name;
  input.value = value;
  form.appendChild(input);
}


document.querySelectorAll('[data-project-id]').forEach((card) => {
  card.addEventListener('click', () => {
    const project = projectItems.find((item) => item.id === card.dataset.projectId);
    if (!project || !projectModal || !projectModalTitle || !projectModalYear || !projectModalDescription || !projectModalImage || !projectModalLinkWrap || !projectModalLink) return;
    projectModalTitle.textContent = project.title;
    projectModalYear.textContent = project.year;
    projectModalDescription.textContent = project.description;

    if (project.imageUrl) {
      projectModalImage.src = project.imageUrl;
      projectModalImage.hidden = false;
    } else {
      projectModalImage.hidden = true;
      projectModalImage.removeAttribute('src');
    }

    if (project.link) {
      projectModalLink.href = project.link;
      projectModalLinkWrap.hidden = false;
    } else {
      projectModalLinkWrap.hidden = true;
      projectModalLink.removeAttribute('href');
    }
    projectModal.hidden = false;
  });
});

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => setActiveFilter(btn.dataset.filter));
});

if (grid && lightbox && lightboxImage && lightboxCaption) {
  grid.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const image = target.closest('img');
    if (!image) return;
    lightboxImage.src = image.src;
    const title = image.dataset.title || '';
    const metadata = image.dataset.metadata || '';
    const description = image.dataset.description || '';
    renderLightboxCaption(title, metadata, description);
    lightbox.hidden = false;
  });
}

if (closeLightboxBtn) {
  closeLightboxBtn.addEventListener('click', closeLightbox);
}

if (lightbox) {
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeLightbox();
    closeProjectModal();
  }
});

if (closeProjectModalBtn) {
  closeProjectModalBtn.addEventListener('click', closeProjectModal);
}
if (projectModal) {
  projectModal.addEventListener('click', (event) => {
    if (event.target === projectModal) closeProjectModal();
  });
}
if (friendsSubscribeForm) {
  friendsSubscribeForm.addEventListener('submit', handleFriendsSubscribe);
}

window.addEventListener('hashchange', renderRoute);

setActiveFilter('me');
renderBlogList();
renderTimeline();
renderRoute();
closeLightbox();
closeProjectModal();
