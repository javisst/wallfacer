Feature: Board presentation
  As a player
  I want a flat grass board with stable cells and raised artwork
  So that walls and knights do not change the size of the map

  Scenario: Walls and knights do not resize the grass cells
    Given a valid game with Blue at row 3 column 3 and Red at row 4 column 4
    And there are no walls
    And Blue is the current player
    Then the board should be flat
    And the grass cells should keep their size
    When Blue clicks row 3 column 5 to build a wall
    Then the grass cells should keep their size
    And there should be a Blue wall at row 3 column 5
    When the ArrowDown key is pressed
    Then the grass cells should keep their size
    And Red should be at row 5 column 4
