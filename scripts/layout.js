(() => {
  const root = document.documentElement;
  const toggle = document.createElement('button');
  toggle.className = 'theme-switch';
  toggle.setAttribute('aria-label', 'Dark mode');
  toggle.title = 'Toggle dark mode';
  toggle.innerHTML = '<span class="sun"></span><span class="moon"></span>';
  const sync = () => toggle.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  toggle.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    sync();
    try { localStorage.setItem('cliffable-theme', root.dataset.theme); } catch {}
  };
  sync();
  document.querySelector('.header-inner').append(toggle);
  for (const a of document.querySelectorAll('.main-nav a')) {
    if (location.pathname.startsWith(a.pathname)) a.setAttribute('aria-current', 'true');
  }

  // Keep the original links usable without dialog support or with modifier keys.
  const previews = document.querySelectorAll('a.lightbox-trigger');
  if (previews.length && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const viewer = document.createElement('dialog');
    viewer.id = 'lightbox';
    viewer.className = 'lightbox';
    viewer.setAttribute('aria-label', 'Enlarged image');
    viewer.innerHTML = '<button type="button" autofocus>Close</button><img id="lightbox-img" alt="">';
    document.body.append(viewer);
    const image = viewer.querySelector('img');
    for (const link of previews) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        image.alt = link.querySelector('img')?.alt || '';
        image.classList.toggle('screenshot', !!link.closest('.design-comparison'));
        image.src = link.href;
        viewer.showModal();
      });
    }
    viewer.addEventListener('click', () => viewer.close());
    viewer.addEventListener('close', () => {
      if (!viewer.open) image.removeAttribute('src');
    });
  }

  const main = document.querySelector('main');
  if (main && !main.matches('.about-profile, .privacy-page') && !main.querySelector('section.about')) {
    main.insertAdjacentHTML('beforeend', `<section class="about">
      <div class="container">
        <h3>About</h3>

        <div class="about-content">
          <img src="/assets/images/profile/cliff-smith-headshot.webp" width="540" height="540" loading="lazy"
            alt="Cliff Smith cloud engineering portfolio headshot" class="about-photo">

          <div class="about-text">
            <p>
              I’m transitioning into cloud architecture, focused on designing and building real-world systems on AWS.
            </p>

            <p>
              Through hands-on projects, I explore how cloud services fit together in practice from networking and
              DNS to scalable, production-ready architectures.
            </p>

            <p>
              This site documents that journey, with a focus on clarity, structure, and implementation.
            </p>
            <p>
              Background in music and education (BMus Hons). AWS Certified Solutions Architect – Associate,
              AWS Certified AI Practitioner, and AWS Certified Cloud Practitioner.
            </p>
          </div>
        </div>
      </div>
    </section>`);
  }
  // Share a continuous gradient across About and Contact in dark mode.
  const about = main?.querySelector('section.about:last-child');
  const footer = document.querySelector('footer');
  if (about && footer && main.nextElementSibling === footer) {
    const end = document.createElement('div');
    end.className = 'page-end';
    footer.before(end);
    end.append(about, footer);
  }

  const icons = new Map(Object.entries({
    "Cybersecurity": "audit-cybersecurity",
    "Risk Assessment": "audit-risk-assessment",
    "Identity & Access Management": "audit-identity-access-management",
    "Endpoint Security": "audit-endpoint-security",
    "Network Security": "audit-network-security",
    "Infrastructure Security": "audit-infrastructure-security",
    "Monitoring & Alerting": "audit-monitoring-alerting",
    "Disaster Recovery": "audit-disaster-recovery",
    "Defence in Depth": "audit-defence-in-depth",
    "AWS": "aws",
    "Zoom": "zoom-icon",
    "Python": "python",
    "Secrets Manager": "aws-secrets-manager",
    "CloudWatch": "aws-cloudwatch",
    "OpenAI": "openai-icon",
    "Adobe Illustrator": "adobe-illustrator",
    "Adobe Photoshop": "adobe-photoshop",
    "WordPress": "wordpress-icon",
    "VS Code": "visual-studio-code",
    "Live Server": "live-server",
    "HTML": "html-5",
    "Git": "git-icon",
    "GitHub": "github-icon",
    "Route 53": "aws-route53",
    "Certificate Manager": "aws-certificate-manager",
    "OpenID Connect": "openid",
    "GitHub Actions": "github-actions",
    "Lambda": "aws-lambda",
    "SQS": "aws-sqs",
    "SES": "aws-ses",
    "Lightsail": "aws-lightsail",
    "CloudFront": "aws-cloudfront",
    "WAF": "aws-waf",
    "Bastion Host": "bastion-host",
    "Internet Gateway": "internet-gateway",
    "Security Groups": "security-groups",
    "Route Tables": "route-tables",
    "NAT Gateway": "nat-gateway",
    "Gateway VPC Endpoints": "gateway-endpoints",
    "VPC": "aws-vpc",
    "EC2": "aws-ec2",
    "Elastic Load Balancing": "aws-elb",
    "EC2 Auto Scaling": "aws-ec2-auto-scaling",
    "DynamoDB": "aws-dynamodb",
    "FinOps": "finops",
    "Budgets": "budgets",
    "RDS": "rds",
    "IAM": "aws-iam",
    "EventBridge": "aws-eventbridge",
    "EventBridge Scheduler": "aws-eventbridge",
    "SNS": "aws-sns",
    "CloudFormation": "aws-cloudformation",
    "S3": "aws-s3"
}));
  for (const tag of document.querySelectorAll('.hero div.tags span')) {
    const label = tag.textContent.trim().replace(/^(AWS|Amazon) /, '');
    const icon = icons.get(label);
    if (!icon) continue;
    const img = new Image(20, 20);
    img.alt = '';
    img.src = '/assets/icons/services/' + icon + '.svg';
    tag.prepend(img);
  }

  const meta = document.querySelector('.engineering-note-article-meta');
  if (meta) {
    const labels = meta.textContent.split('•');
    meta.classList.add('tags');
    meta.replaceChildren(...labels.map(label => {
      const span = document.createElement('span');
      span.textContent = label.trim();
      return span;
    }));
    meta.parentElement.append(meta);
  }
  const article = document.querySelector('.engineering-note-content-section > .container, section > .container:has(> .content-block)');
  if (!article) return;
  const headings = [...article.querySelectorAll('h2')];
  if (!headings.length) return;
  const layout = document.createElement('div');
  layout.className = 'reading-layout container';
  article.before(layout);
  const contents = document.createElement('details');
  contents.className = 'contents';
  contents.innerHTML = '<summary>On this page</summary><nav aria-label="On this page"></nav>';
  const nav = contents.querySelector('nav');
  layout.append(contents, article);
  const wide = matchMedia('(min-width: 960px)');
  const resize = () => { contents.open = wide.matches; };
  resize();
  wide.addEventListener('change', resize);

  const links = headings.map((h, index) => {
    const name = h.textContent.trim().replace(/\s+/g, ' ');
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    if (!h.id) h.id = slug && !document.getElementById(slug) ? slug : 'section-' + index;
    const link = document.createElement('a');
    link.href = '#' + h.id;
    link.textContent = name;
    link.onclick = () => { if (!wide.matches) contents.open = false; };
    nav.append(link);

    // Projects already group the body. Group the paragraphs and figures in
    // notes and keep the original heading as the navigation target.
    let body = h.nextElementSibling;
    if (!body?.matches('.content-block')) {
      body = document.createElement('div');
      h.after(body);
      while (body.nextSibling && body.nextSibling.nodeName !== 'H2') {
        body.append(body.nextSibling);
      }
    }
    body.classList.add('article-body');
    const section = document.createElement('div');
    section.className = 'article-section';
    section.classList.toggle('tinted', index % 2 === 1);
    h.before(section);
    section.append(h, body);
    return link;
  });
  let current;
  function highlight() {
    const end = window.scrollY + innerHeight >= root.scrollHeight - 2;
    const index = end ? headings.length - 1 : Math.max(0, headings.findLastIndex(h => h.getBoundingClientRect().top <= 90));
    if (links[index] === current) return;
    current?.removeAttribute('aria-current');
    current = links[index];
    current.setAttribute('aria-current', 'location');
    if (wide.matches && contents.open) {
      const offset = current.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      if (offset < 0 || offset + current.offsetHeight > nav.clientHeight)
        nav.scrollTop += offset - nav.clientHeight / 2;
    }
  }
  addEventListener('scroll', highlight, { passive: true });
  addEventListener('resize', highlight);
  highlight();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
