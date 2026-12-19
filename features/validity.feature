Feature: Path-preserving wall building
  As a player
  I want invalid wall builds to be rejected
  So that every shared game state leaves both players a route to victory

  Scenario: A build cannot seal Blue inside a region
    Given a valid game with Blue at row 7 column 7 and Red at row 0 column 7
    And there is a Blue wall at row 6 column 7
    And there is a Blue wall at row 7 column 6
    And there is a Blue wall at row 7 column 8
    And there is a Blue wall at row 8 column 6
    And there is a Blue wall at row 8 column 8
    And Red is the current player
    When Red attempts to build a wall at row 9 column 7
    Then there should be no wall at row 9 column 7
    And Red should remain the current player
    And the action history should not change

  Scenario: A build cannot seal Red inside a region
    Given a valid game with Blue at row 15 column 7 and Red at row 7 column 7
    And there is a Blue wall at row 6 column 7
    And there is a Blue wall at row 7 column 6
    And there is a Blue wall at row 7 column 8
    And there is a Blue wall at row 8 column 6
    And there is a Blue wall at row 8 column 8
    And Blue is the current player
    When Blue attempts to build a wall at row 9 column 7
    Then there should be no wall at row 9 column 7
    And Blue should remain the current player
    And the action history should not change

  Scenario: Characters do not obstruct pathfinding
    Given a valid game with Blue at row 7 column 7 and Red at row 7 column 8
    And there is a Blue wall at row 6 column 7
    And there is a Blue wall at row 7 column 6
    And there is a Blue wall at row 8 column 7
    And Blue is the current player
    When Blue clicks row 10 column 10 to build a wall
    Then there should be a Blue wall at row 10 column 10
    And Blue should still have a path to row 0
    And Red should be the current player

  Scenario: A build that preserves both paths is accepted
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When Blue clicks row 7 column 7 to build a wall
    Then Blue should still have a path to row 0
    And Red should still have a path to row 15
    And there should be a Blue wall at row 7 column 7
