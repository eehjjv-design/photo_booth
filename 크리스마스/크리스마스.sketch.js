let savebt, cam, takepicturebt, picture, resetbt;
let paint, accimg, accimg2, connectbt, port, sen;
let bodyPose;
let poses = [];
let ears = [];

async function setup() {
  // 프레임 크기 640 x 640
  createCanvas(640, 640);

  // 카메라 크기 640 x 640
  cam = createCapture(VIDEO, { flipped: true });
  cam.size(640, 640);
  cam.hide();

  port = createSerial();

  savebt = createButton("저장");
  savebt.mousePressed(() => saveCanvas('photo', 'jpg'));

  takepicturebt = createButton("사진 촬영");
  takepicturebt.mousePressed(takepicture);

  resetbt = createButton("초기화");
  resetbt.mousePressed(() => picture = 0);

  connectbt = createButton("시리얼통신 연결");
  connectbt.mousePressed(connect);

  paint = await loadImage("background-removed.png");

  bodyPose = await ml5.bodyPose("MoveNet", { flipped: true });
  bodyPose.detectStart(cam, gotPoses);

  accimg = await loadImage("nose.png");
  accimg.resize(60, 0);

  accimg2 = await loadImage("horn.png");
  accimg2.resize(250, 0);
}

function draw() {
  if (!picture) {
    image(cam, 0, 0, 640, 640);
    image(paint, 0, 0);

    for (let pose of poses) {
      circle(pose.x, pose.y, 10);
      image(accimg, pose.x - 30, pose.y - 30);
    }

    for (let ear of ears) {
      image(accimg2, ear.x - 45, ear.y - 200);
    }

    if (port.available() > 0) {
      let data = port.readUntil('\n');
      sen = int(trim(data));
      console.log(sen);
      tint(sen, 255, sen);
    }
  }

  if (mouseIsPressed) {
    stroke("black");
    strokeWeight(3);
    line(pmouseX, pmouseY, mouseX, mouseY);
  }
}

function takepicture() {
  picture = get();
  image(picture, 0, 0);
}

function gotPoses(results) {
  console.log(results);

  poses = [];
  ears = [];

  for (let person of results) {
    if (person.nose) {
      poses.push({
        x: person.nose.x,
        y: person.nose.y
      });
    }

    if (person.left_ear) {
      ears.push({
        x: person.left_ear.x,
        y: person.left_ear.y
      });
    }
  }
}

function connect() {
  if (!port.opened()) port.open(9600);
  else port.close();
}