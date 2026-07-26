PIXEL_SIZE = 8;

BOARD_WIDTH = 10.5 * PIXEL_SIZE;
BOARD_HEIGHT = 15 * PIXEL_SIZE;
BOARD_THICKNESS = PIXEL_SIZE / 2;

PAPER_WIDTH = 9.5 * PIXEL_SIZE;
PAPER_HEIGHT = 14 * PIXEL_SIZE;
PAPER_THICKNESS = 1;

CLIP_ANGLE = 20;

module board() {
  color("#7B3F00")
    cube([BOARD_WIDTH, BOARD_HEIGHT, BOARD_THICKNESS]);
}

module paper() {
  color("white")
    translate([0, -1 * PIXEL_SIZE / 2, 0])
      cube([PAPER_WIDTH, PAPER_HEIGHT, PAPER_THICKNESS]);
}

module pixel(width = 1, height = 1, thickness = 1) {
  cube([width * PIXEL_SIZE, height * PIXEL_SIZE, thickness]);
}

module clip_shape_3d(thickness = 1) {
  translate([3 * PIXEL_SIZE, 0, 0])
    pixel(width=2, thickness=thickness);
  translate([5 * PIXEL_SIZE, PIXEL_SIZE, 0])
    pixel(thickness=thickness);
  translate([2 * PIXEL_SIZE, PIXEL_SIZE, 0])
    pixel(thickness=thickness);
  translate([PIXEL_SIZE, 2 * PIXEL_SIZE, 0])
    pixel(width=6, thickness=thickness);
  translate([0, 3 * PIXEL_SIZE, 0])
    pixel(width=8, thickness=thickness);
}

module clip() {
  color("#c0c0c0") {
    // top part
    translate([0, PIXEL_SIZE / 4, PIXEL_SIZE * 1.25])
      rotate([-1 * CLIP_ANGLE, 0, 0])
        clip_shape_3d(thickness=PIXEL_SIZE / 2);

    // bottom part
    clip_shape_3d(thickness=(PIXEL_SIZE / 4));
  }
}

module clipboard_with_paper() {
  board();

  translate([(BOARD_WIDTH - PAPER_WIDTH) / 2, (BOARD_HEIGHT - PAPER_HEIGHT), BOARD_THICKNESS])
    paper();

  translate([BOARD_WIDTH * 0.88, PIXEL_SIZE * 17, PIXEL_SIZE / 2])
    rotate([0, 0, 180])
      clip();
}

translate([-5,0,8])
  rotate([-90,0,0])
    scale(0.118)
      clipboard_with_paper();
